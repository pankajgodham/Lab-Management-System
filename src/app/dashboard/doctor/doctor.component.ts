import { Component, OnInit } from '@angular/core';
import { DoctorService } from 'src/app/core/services/doctor.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-doctor',
  templateUrl: './doctor.component.html'
})
export class DoctorComponent implements OnInit {

  doctors: any[] = [];
  showAddForm = false;

  doctorData: any[] = [
    { name: '', specialization: '' }
  ];

  constructor(private doctorService: DoctorService) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors() {
    this.doctorService.getAll().subscribe(res => {
     
      this.doctors = res.map(d => ({
        ...d,
        isEdit: false,
        editName: d.name,
        editSpecialization: d.specialization
      }));
    });
  }

  
  openAddDoctor() {
    this.showAddForm = true;
    this.doctorData = [{ name: '', specialization: '' }];
  }

  cancelAdd() {
    this.showAddForm = false;
  }

  addDoctorRow() {
    this.doctorData.push({ name: '', specialization: '' });
  }

  removeDoctorRow(index: number) {
    if (this.doctorData.length > 1) {
      this.doctorData.splice(index, 1);
    }
  }

  saveDoctors() {
    if (this.doctorData.some(d => !d.name || !d.specialization )) {
      Swal.fire('Error', 'Please fill all fields', 'error');
      return;
    }

    Promise.all(
      this.doctorData.map(d => this.doctorService.create(d).toPromise())
    ).then(() => {
      Swal.fire('Added', 'Doctors added successfully', 'success');
      this.showAddForm = false;
      this.loadDoctors();
    });
  }


  editDoctor(d: any) {
    d.isEdit = true;
    d.editName = d.name;
    editEmail:d.email;
    d.editSpecialization = d.specialization;
  }

  cancelEdit(d: any) {
    d.isEdit = false;
    d.editName = d.name;
    editEmail:d.email,
    d.editSpecialization = d.specialization;
  }

  updateDoctor(d: any) {
    if (!d.editName || !d.editSpecialization) {
      Swal.fire('Error', 'Fields cannot be empty', 'error');
      return;
    }

    const payload = {
      name: d.editName,
      specialization: d.editSpecialization
    };

    this.doctorService.update(d.id, payload).subscribe(() => {
      d.name = d.editName;
      d.specialization = d.editSpecialization;
      d.isEdit = false;

      Swal.fire('Updated', 'Doctor updated successfully', 'success');
    });
  }

 
  deleteDoctor(id: number) {
    Swal.fire({
      title: 'Delete doctor?',
      icon: 'warning',
      showCancelButton: true
    }).then(result => {
      if (result.isConfirmed) {
        this.doctorService.delete(id).subscribe(() => {
          Swal.fire('Deleted', 'Doctor removed', 'success');
          this.loadDoctors();
        });
      }
    });
  }
}
