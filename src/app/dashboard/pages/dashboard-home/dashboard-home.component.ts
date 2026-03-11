import { Component, OnInit } from '@angular/core';
import { DashboardService } from 'src/app/core/services/dashboard.service';
import { PatientService } from 'src/app/core/services/patient.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashboard-home',
  templateUrl: './dashboard-home.component.html'
})
export class DashboardHomeComponent implements OnInit {

  searchText = '';

  cards: any[] = [];

  patients: any[] = [];      
  allPatients: any[] = [];   

  loading = true;

  editingId: number | null = null;
  editPatient: any = {};

  constructor(
    private dashboardService: DashboardService,
    private patientService: PatientService
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
    this.loadPatients();
  }

  loadDashboard() {
    this.dashboardService.getSummary().subscribe(res => {
      this.cards = [
        { title: 'Total Patients', value: res.totalPatients },
        { title: 'Total Doctors', value: res.totalDoctors },
        { title: 'Total Orders', value: res.totalOrders },
        { title: 'Total Reports', value: res.totalReports }
      ];
    });
  }

  loadPatients() {
    this.patientService.getAll().subscribe({
      next: res => {
        this.allPatients = res;   
        this.patients = res;      
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.loading = false;
      }
    });
  }


  filterPatients() {
    const text = this.searchText.toLowerCase().trim();

    if (!text) {
      this.patients = this.allPatients; 
      return;
    }

    this.patients = this.allPatients.filter(p =>
      p.name.toLowerCase().includes(text) ||
      p.phone.includes(text) ||
      p.gender.toLowerCase().includes(text)
    );
  }

  startEdit(patient: any) {
    this.editingId = patient.id;
    this.editPatient = { ...patient };
  }

  saveEdit() {
    this.patientService.update(this.editingId!, this.editPatient)
      .subscribe(() => {

        const index = this.patients.findIndex(p => p.id === this.editingId);
        this.patients[index] = { ...this.editPatient };

       
        const backupIndex = this.allPatients.findIndex(p => p.id === this.editingId);
        this.allPatients[backupIndex] = { ...this.editPatient };

        this.editingId = null;

        Swal.fire({
          icon: 'success',
          title: 'Patient updated',
          timer: 1200,
          showConfirmButton: false
        });
      });
  }

  cancelEdit() {
    this.editingId = null;
  }

  deletePatient(id: number) {
    Swal.fire({
      title: 'Delete patient?',
      text: 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Yes, delete'
    }).then(result => {
      if (result.isConfirmed) {
        this.patientService.delete(id).subscribe(() => {
          this.patients = this.patients.filter(p => p.id !== id);
          this.allPatients = this.allPatients.filter(p => p.id !== id);

          Swal.fire('Deleted!', 'Patient removed.', 'success');
        });
      }
    });
  }
}
