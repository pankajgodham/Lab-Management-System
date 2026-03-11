import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { DoctorService } from 'src/app/core/services/doctor.service';
import { LabTestService } from 'src/app/core/services/lab-test.service';
import { ReportService } from 'src/app/core/services/report.service';
import { TestOrderService } from 'src/app/core/services/test-order.service';
import { TokenService } from 'src/app/core/services/token.service';
import {
  CreateTestOrderDto,
  LabTest,
  Patient,
  TestOrder,
  TestOrderDetails
} from 'src/app/Shared/Models/test-order.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-doctor-dashboard',
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.css']
})
export class DoctorDashboardComponent implements OnInit {
  activeView: 'dashboard' | 'orders' | 'create-order' | 'order-details' | 'reports' = 'dashboard';

  orders: TestOrder[] = [];
  labTests: LabTest[] = [];
  reports: any[] = [];
  selectedOrderDetails: TestOrderDetails | null = null;

  totalOrders = 0;
  pendingOrders = 0;
  completedOrders = 0;
  totalReports = 0;

  patientData: Patient = { name: '', age: 0, gender: 'Male', phone: '' };
  selectedTestIds: number[] = [];
  selectedDoctorId: number = 0;

  doctorName = 'Doctor';
  doctorEmail = '';

  // Report modal
  showReportModal = false;
  selectedReport: any = null;

  constructor(
    private orderService: TestOrderService,
    private labTestService: LabTestService,
    private reportService: ReportService,
    private doctorService: DoctorService,
    private tokenService: TokenService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.tokenService.getUser();
    console.log('User from TokenService:', user);

    this.selectedDoctorId = user?.doctorId || 0;
    this.doctorName = user?.name || 'Doctor';
    this.doctorEmail = user?.email || '';

    console.log('selectedDoctorId:', this.selectedDoctorId);

    this.loadOrders();
    this.loadLabTests();
    this.loadReports();
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.totalOrders = data.length;
        this.pendingOrders = data.filter(o => o.status === 'Pending').length;
        this.completedOrders = data.filter(o => o.status === 'Completed').length;
      },
      error: (err) => console.error('Error loading orders:', err)
    });
  }

  loadLabTests(): void {
    this.labTestService.getAll().subscribe({
      next: (data) => { this.labTests = data; },
      error: (err) => console.error('Error loading lab tests:', err)
    });
  }

  loadReports(): void {
    this.reportService.getReportsByDoctor().subscribe({
      next: (data) => {
        this.reports = data;
        this.totalReports = data.length;
      },
      error: (err) => console.error('Error loading reports:', err)
    });
  }

  navigate(view: 'dashboard' | 'orders' | 'create-order' | 'order-details' | 'reports'): void {
    this.activeView = view;
    if (view === 'orders') this.loadOrders();
    if (view === 'reports') this.loadReports();
  }

  viewDetails(orderId: number): void {
    this.orderService.getOrderDetails(orderId).subscribe({
      next: (data) => {
        this.selectedOrderDetails = data;
        this.activeView = 'order-details';
      },
      error: () => Swal.fire('Error', 'Failed to load order details', 'error')
    });
  }

  backToOrders(): void {
    this.selectedOrderDetails = null;
    this.activeView = 'orders';
  }

  onTestChange(testId: number, event: any): void {
    if (event.target.checked) {
      this.selectedTestIds.push(testId);
    } else {
      this.selectedTestIds = this.selectedTestIds.filter(id => id !== testId);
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

  resetForm(): void {
    this.patientData = { name: '', age: 0, gender: 'Male', phone: '' };
    this.selectedTestIds = [];
  }

  saveOrder(): void {
    if (!this.patientData.name.trim()) return this.toast('error', 'Enter patient name');
    if (this.patientData.age <= 0) return this.toast('error', 'Enter valid age');
    if (!this.patientData.phone.trim()) return this.toast('error', 'Enter phone number');
    if (this.selectedTestIds.length === 0) return this.toast('error', 'Select at least one test');

    if (!this.selectedDoctorId || this.selectedDoctorId === 0) {
      return this.toast('error', 'Doctor profile not found. Please re-login.');
    }

    const orderData: CreateTestOrderDto = {
      patient: this.patientData,
      doctorId: this.selectedDoctorId,
      labTestIds: this.selectedTestIds
    };

    this.orderService.createOrder(orderData).subscribe({
      next: () => {
        Swal.fire({ title: 'Success', text: 'Order created!', icon: 'success', timer: 1500, showConfirmButton: false });
        this.resetForm();
        this.navigate('orders');
      },
      error: (err) => Swal.fire('Error', err.error?.error || 'Failed to create order', 'error')
    });
  }

  // Report modal
  viewReport(report: any): void {
    this.selectedReport = { ...report };
    this.showReportModal = true;
  }

  closeReportModal(): void {
    this.showReportModal = false;
    this.selectedReport = null;
  }

  getStatusClass(status: string | null): string {
    switch (status) {
      case 'Pending': return 'status-pending';
      case 'Completed': return 'status-completed';
      case 'InProgress': return 'status-inprogress';
      case 'Cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  logout(): void {
    Swal.fire({
      title: 'Logout?',
      text: 'Are you sure you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0f1923',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Yes, logout'
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.logout().subscribe({
          next: () => {
            this.tokenService.clear();
            this.router.navigate(['/auth/login']);
          },
          error: () => {
            this.tokenService.clear();
            this.router.navigate(['/auth/login']);
          }
        });
      }
    });
  }

  private toast(icon: 'error' | 'success', text: string): void {
    Swal.fire({ toast: true, position: 'top-end', icon, text, timer: 2000, showConfirmButton: false });
  }
}