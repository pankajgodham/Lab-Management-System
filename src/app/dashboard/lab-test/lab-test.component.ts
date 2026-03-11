import { Component, OnInit } from '@angular/core';
import { LabTestService } from 'src/app/core/services/lab-test.service';
import { TestParameterService } from 'src/app/core/services/test-parameter.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lab-test',
  templateUrl: './lab-test.component.html'
})
export class LabTestComponent implements OnInit {

  labTests: any[] = [];

  // ---------- ADD FORM ----------
  showAddForm = false;
  labTestData: any[] = [];

  // ---------- PARAMS FORM ----------
  showParamsForm = false;
  selectedTest: any = null;
  editParams: any[] = [];

  constructor(
    private labTestService: LabTestService,
    private paramService: TestParameterService
  ) {}

  ngOnInit(): void {
    this.loadLabTests();
  }

  // ============================================================
  // LOAD
  // ============================================================
  loadLabTests() {
    this.labTestService.getAll().subscribe(res => {
      this.labTests = res.map(t => ({
        ...t,
        isEdit: false,
        editTestName: t.testName,
        editPrice: t.price,
        parameters: t.parameters || []
      }));
    });
  }

  // ============================================================
  // ADD LAB TEST
  // ============================================================
  openAdd() {
    this.showAddForm = true;
    this.showParamsForm = false;
    this.labTestData = [this.newTestRow()];
  }

  cancelAdd() {
    this.showAddForm = false;
  }

  private newTestRow() {
    return {
      testName: '',
      price: null,
      parameters: [{ parameterName: '', normalRange: '' }]
    };
  }

  addRow() {
    this.labTestData.push(this.newTestRow());
  }

  removeRow(index: number) {
    if (this.labTestData.length > 1) {
      this.labTestData.splice(index, 1);
    }
  }

  // ---------- Parameters inside Add Form ----------
  addParam(test: any) {
    test.parameters.push({ parameterName: '', normalRange: '' });
  }

  removeParam(test: any, index: number) {
    if (test.parameters.length > 1) {
      test.parameters.splice(index, 1);
    }
  }

  saveLabTests() {
    // Validate test fields
    const hasEmptyTest = this.labTestData.some(t => !t.testName || t.price == null);
    if (hasEmptyTest) {
      Swal.fire('Error', 'Please fill Test Name and Price for all tests', 'error');
      return;
    }

    // Validate parameters (only filled rows — skip completely empty ones)
    for (const t of this.labTestData) {
      const filledParams = t.parameters.filter((p: any) => p.parameterName.trim() !== '');
      // If user half-filled a param row (has name but no range), still allow it — range is optional
      t.parameters = filledParams; // strip blank rows before saving
    }

    const createRequests = this.labTestData.map(t => {
      return this.labTestService.create({ testName: t.testName, price: t.price })
        .toPromise()
        .then((createdTest: any) => {
          // Save parameters for this test if any
          if (t.parameters && t.parameters.length > 0) {
            const paramPayloads = t.parameters.map((p: any) => ({
              testId: createdTest.id,
              parameterName: p.parameterName,
              normalRange: p.normalRange
            }));
            return Promise.all(
              paramPayloads.map((pp: any) => this.paramService.create(pp).toPromise())
            );
          }
          return Promise.resolve([] as any[]);
        });
    });

    Promise.all(createRequests).then(() => {
      Swal.fire('Added', 'Lab tests saved successfully', 'success');
      this.showAddForm = false;
      this.loadLabTests();
    }).catch(() => {
      Swal.fire('Error', 'Something went wrong while saving', 'error');
    });
  }

  // ============================================================
  // INLINE EDIT (Test Name & Price only)
  // ============================================================
  editTest(test: any) {
    test.isEdit = true;
  }

  cancelEdit(test: any) {
    test.isEdit = false;
    test.editTestName = test.testName;
    test.editPrice = test.price;
  }

  updateTest(test: any) {
    const payload = {
      testName: test.editTestName,
      price: test.editPrice
    };

    this.labTestService.update(test.id, payload).subscribe(() => {
      Swal.fire('Updated', 'Lab test updated successfully', 'success');
      test.testName = test.editTestName;
      test.price = test.editPrice;
      test.isEdit = false;
    });
  }

  // ============================================================
  // DELETE TEST
  // ============================================================
  deleteTest(id: number) {
    Swal.fire({
      title: 'Delete lab test?',
      text: 'This will also delete all its parameters.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33'
    }).then(result => {
      if (result.isConfirmed) {
        this.labTestService.delete(id).subscribe(() => {
          Swal.fire('Deleted', 'Lab test removed', 'success');
          this.loadLabTests();
        });
      }
    });
  }

  // ============================================================
  // MANAGE PARAMETERS (separate form for existing tests)
  // ============================================================
  openParams(test: any) {
    this.selectedTest = test;
    this.showParamsForm = true;
    this.showAddForm = false;

    // Load existing parameters from the server
    this.paramService.getByTestId(test.id).subscribe((params: any[]) => {
      if (params && params.length > 0) {
        this.editParams = params.map(p => ({ ...p })); // clone to avoid direct mutation
      } else {
        this.editParams = [{ parameterName: '', normalRange: '' }];
      }
    });
  }

  closeParams() {
    this.showParamsForm = false;
    this.selectedTest = null;
    this.editParams = [];
    this.loadLabTests(); // refresh badge counts
  }

  addEditParam() {
    this.editParams.push({ parameterName: '', normalRange: '' });
  }

  removeEditParam(index: number, param: any) {
    // If param has an id it exists in DB — delete it
    if (param.id) {
      this.paramService.delete(param.id).subscribe(() => {
        this.editParams.splice(index, 1);
        if (this.editParams.length === 0) {
          this.editParams.push({ parameterName: '', normalRange: '' });
        }
      });
    } else {
      this.editParams.splice(index, 1);
      if (this.editParams.length === 0) {
        this.editParams.push({ parameterName: '', normalRange: '' });
      }
    }
  }

  saveParams() {
    if (!this.selectedTest) return;

    const validParams = this.editParams.filter(p => p.parameterName && p.parameterName.trim() !== '');

    if (validParams.length === 0) {
      Swal.fire('Error', 'Add at least one parameter name', 'error');
      return;
    }

    const requests = validParams.map(p => {
      if (p.id) {
        // Update existing
        return this.paramService.update(p.id, {
          parameterName: p.parameterName,
          normalRange: p.normalRange
        }).toPromise();
      } else {
        // Create new
        return this.paramService.create({
          testId: this.selectedTest.id,
          parameterName: p.parameterName,
          normalRange: p.normalRange
        }).toPromise();
      }
    });

    Promise.all(requests).then(() => {
      Swal.fire('Saved', 'Parameters saved successfully', 'success');
      this.closeParams();
    }).catch(() => {
      Swal.fire('Error', 'Something went wrong while saving parameters', 'error');
    });
  }
}