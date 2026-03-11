import { Component, OnInit } from '@angular/core';
import { DoctorService } from 'src/app/core/services/doctor.service';
import { LabTestService } from 'src/app/core/services/lab-test.service';
import { ReportService } from 'src/app/core/services/report.service';
import { TestOrderService } from 'src/app/core/services/test-order.service';
import { TestParameterService } from 'src/app/core/services/test-parameter.service';
import {
  CreateTestOrderDto,
  Doctor,
  LabTest,
  Patient,
  TestOrder,
  TestOrderDetails
} from 'src/app/Shared/Models/test-order.model';
import Swal from 'sweetalert2';

interface ParamResult {
  parameterId:   number;
  parameterName: string;
  normalRange:   string;
  resultValue:   string;
  status:        'Normal' | 'High' | 'Low' | 'Critical';
}

@Component({
  selector: 'app-test-order',
  templateUrl: './test-order.component.html',
  styleUrls: ['./test-order.component.css']
})
export class TestOrderComponent implements OnInit {

  orders: TestOrder[]   = [];
  doctors: Doctor[]     = [];
  labTests: LabTest[]   = [];

  showAddForm       = false;
  showDetailsModal  = false;
  showUploadForm    = false;

  selectedOrderDetails: TestOrderDetails | null = null;
  selectedOrderIdForUpload: number | null       = null;

  testParameters:    any[]         = [];
  paramResults:      ParamResult[] = [];
  loadingParameters: boolean       = false;

  reportData = { testId: 0, testName: '', result: '' };

  patientData: Patient  = { name: '', age: 0, gender: 'Male', phone: '' };
  selectedDoctorId: number  = 0;
  selectedTestIds:  number[] = [];

  constructor(
    private orderService:   TestOrderService,
    private doctorService:  DoctorService,
    private labTestService: LabTestService,
    private reportService:  ReportService,
    private paramService:   TestParameterService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
    this.loadDoctors();
    this.loadLabTests();
  }

  // ============================================================
  // ORDERS
  // ============================================================
  loadOrders(): void {
    this.orderService.getAllOrders().subscribe({
      next: (data) => this.orders = data,
      error: (err) => console.error('Error loading orders:', err)
    });
  }

  getStatusBadgeClass(status: string | null): string {
    switch (status) {
      case 'Pending':         return 'bg-warning text-dark';
      case 'SampleCollected': return 'bg-info text-dark';
      case 'InProgress':      return 'bg-primary';
      case 'Completed':       return 'bg-success';
      case 'Cancelled':       return 'bg-danger';
      default:                return 'bg-secondary';
    }
  }

  deleteOrder(id: number): void {
    Swal.fire({
      title: 'Delete Test Order?',
      text: 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it'
    }).then(result => {
      if (result.isConfirmed) {
        this.orderService.deleteOrder(id).subscribe({
          next: () => {
            Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1500, showConfirmButton: false });
            this.loadOrders();
          },
          error: (err) => Swal.fire('Failed!', err.error?.error || 'Unable to delete order.', 'error')
        });
      }
    });
  }

  // ============================================================
  // CREATE ORDER
  // ============================================================
  openAdd(): void {
    this.showDetailsModal = false;
    this.showUploadForm   = false;
    this.showAddForm      = true;
    this.resetForm();
  }

  cancelAdd(): void {
    this.showAddForm = false;
    this.resetForm();
  }

  resetForm(): void {
    this.patientData      = { name: '', age: 0, gender: 'Male', phone: '' };
    this.selectedDoctorId = 0;
    this.selectedTestIds  = [];
  }

  loadDoctors(): void {
    this.doctorService.getAll().subscribe({
      next: (data) => this.doctors = data,
      error: (err) => console.error('Error loading doctors:', err)
    });
  }

  loadLabTests(): void {
    this.labTestService.getAll().subscribe({
      next: (data) => this.labTests = data,
      error: (err) => console.error('Error loading lab tests:', err)
    });
  }

  onTestChange(testId: number, event: any): void {
    if (event.target.checked) {
      this.selectedTestIds.push(testId);
    } else {
      const index = this.selectedTestIds.indexOf(testId);
      if (index > -1) this.selectedTestIds.splice(index, 1);
    }
  }

  isTestSelected(testId: number): boolean {
    return this.selectedTestIds.includes(testId);
  }

  getTotalAmount(): number {
    return this.labTests
      .filter(t => this.selectedTestIds.includes(t.id))
      .reduce((sum, t) => sum + t.price, 0);
  }

  saveOrder(): void {
    if (!this.patientData.name.trim())     { alert('Please enter patient name');        return; }
    if (this.patientData.age <= 0)         { alert('Please enter valid age');           return; }
    if (!this.patientData.phone.trim())    { alert('Please enter phone number');        return; }
    if (this.selectedDoctorId === 0)       { alert('Please select a doctor');           return; }
    if (this.selectedTestIds.length === 0) { alert('Please select at least one test'); return; }

    const orderData: CreateTestOrderDto = {
      patient:    this.patientData,
      doctorId:   this.selectedDoctorId,
      labTestIds: this.selectedTestIds
    };

    this.orderService.createOrder(orderData).subscribe({
      next: () => {
        alert('Order created successfully!');
        this.showAddForm = false;
        this.loadOrders();
        this.resetForm();
      },
      error: (err) => alert('Failed to create order: ' + (err.error?.error || err.message))
    });
  }

  // ============================================================
  // VIEW DETAILS MODAL
  // ============================================================
  viewDetails(orderId: number): void {
    this.orderService.getOrderDetails(orderId).subscribe({
      next: (data) => {
        this.selectedOrderDetails = data;
        this.showAddForm          = false;
        this.showUploadForm       = false;
        this.showDetailsModal     = true;
      },
      error: () => alert('Failed to load order details')
    });
  }

  closeDetailsModal(): void {
    this.showDetailsModal     = false;
    this.selectedOrderDetails = null;
  }

  openUploadModal(): void {
    this.showDetailsModal = false;
    if (this.selectedOrderDetails) {
      this.openUploadForm(this.selectedOrderDetails.orderId);
    }
  }

  // ============================================================
  // UPLOAD REPORT
  // ============================================================
  openUploadForm(orderId: number): void {
    this.orderService.getOrderDetails(orderId).subscribe({
      next: (data) => {
        this.selectedOrderDetails     = data;
        this.selectedOrderIdForUpload = orderId;
        this.showDetailsModal = false;
        this.showAddForm      = false;
        this.showUploadForm   = true;
        this.reportData       = { testId: 0, testName: '', result: '' };
        this.testParameters   = [];
        this.paramResults     = [];
      },
      error: () => Swal.fire('Error', 'Unable to load order details', 'error')
    });
  }

  cancelUpload(): void {
    this.showUploadForm           = false;
    this.selectedOrderIdForUpload = null;
    this.selectedOrderDetails     = null;
    this.reportData               = { testId: 0, testName: '', result: '' };
    this.testParameters           = [];
    this.paramResults             = [];
  }

  // Fires when test dropdown changes in the upload form
  onReportTestChange(testId: number): void {
    this.testParameters    = [];
    this.paramResults      = [];
    this.reportData.result = '';

    if (!testId || testId === 0) return;

    this.loadingParameters = true;

    this.paramService.getByTestId(testId).subscribe({
      next: (params: any[]) => {
        this.testParameters = params;
        this.paramResults   = params.map(p => ({
          parameterId:   p.id,
          parameterName: p.parameterName,
          normalRange:   p.normalRange || '',
          resultValue:   '',
          status:        'Normal' as const
        }));
        this.loadingParameters = false;
      },
      error: () => {
        this.loadingParameters = false;
        // silently fall back to plain textarea
      }
    });
  }

  submitReport(): void {
    if (!this.selectedOrderIdForUpload) {
      Swal.fire('Error', 'Invalid order selected', 'error');
      return;
    }

    if (this.reportData.testId === 0) {
      Swal.fire('Error', 'Please select a test', 'error');
      return;
    }

    const selectedTest = this.selectedOrderDetails?.tests
      .find(t => t.testId === this.reportData.testId);

    let resultToSave = '';

    // ── Case 1: parameters exist → serialize all rows as JSON into Result ──
    if (this.testParameters.length > 0) {

      const emptyParam = this.paramResults.find(p => !p.resultValue.trim());
      if (emptyParam) {
        Swal.fire('Error', `Please enter result for: ${emptyParam.parameterName}`, 'error');
        return;
      }

      // Store all parameter data as a JSON string in the Result column
      resultToSave = JSON.stringify(
        this.paramResults.map(p => ({
          parameterName: p.parameterName,
          normalRange:   p.normalRange,
          resultValue:   p.resultValue,
          status:        p.status
        }))
      );

    // ── Case 2: no parameters → plain text ──
    } else {

      if (!this.reportData.result.trim()) {
        Swal.fire('Error', 'Please enter test result', 'error');
        return;
      }

      resultToSave = this.reportData.result;
    }

    // Single unified payload — everything stored in Result column
    const payload = {
      id:          0,
      orderId:     this.selectedOrderIdForUpload,
      testId:      this.reportData.testId,
      testName:    selectedTest?.testName || '',
      result:      resultToSave,
      reportDate:  new Date().toISOString(),
      patientName: this.selectedOrderDetails?.patientName || ''
    };

    this.reportService.addReport(payload).subscribe({
      next: () => {
        Swal.fire({
          title: 'Success',
          text:  'Report saved successfully',
          icon:  'success',
          timer: 1500,
          showConfirmButton: false
        });
        this.cancelUpload();
        this.loadOrders();
      },
      error: (err) => Swal.fire('Failed', err.error?.error || 'Unable to save report', 'error')
    });
  }

  // ============================================================
  // HELPERS — use when displaying reports
  // ============================================================

  // Returns true if result is a parameter-wise JSON array
  isParameterResult(result: string): boolean {
    try {
      const parsed = JSON.parse(result);
      return Array.isArray(parsed);
    } catch {
      return false;
    }
  }

  // Parses JSON result string back into parameter rows for display
  parseParameterResults(result: string): any[] {
    try {
      return JSON.parse(result);
    } catch {
      return [];
    }
  }

  getOrderTotal(order: TestOrder): number {
    return 0;
  }
}