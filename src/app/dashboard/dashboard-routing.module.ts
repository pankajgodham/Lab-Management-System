import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardHomeComponent } from './pages/dashboard-home/dashboard-home.component';
import { LayoutComponent } from './layout/layout.component';
import { AddPatientComponent } from './add-patient/add-patient.component';
import { DoctorComponent } from './doctor/doctor.component';
import { LabTestComponent } from './lab-test/lab-test.component';
import { TestOrderComponent } from './test-order/test-order.component';
import { ReportComponent } from './report/report.component';

const routes: Routes = [
   {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', component: DashboardHomeComponent },
      { path: 'add-patient', component: AddPatientComponent },
      { path: 'doctor', component: DoctorComponent },
       { path: 'lab-test', component: LabTestComponent },
       { path: 'lab-order', component: TestOrderComponent },
       { path:   'report', component: ReportComponent },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule { }
