import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { LayoutComponent } from './layout/layout.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { HeaderComponent } from './header/header.component';
import { DashboardHomeComponent } from './pages/dashboard-home/dashboard-home.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AddPatientComponent } from './add-patient/add-patient.component';
import { DoctorComponent } from './doctor/doctor.component';
import { LabTestComponent } from './lab-test/lab-test.component';
import { TestOrderComponent } from './test-order/test-order.component';
import { ReportComponent } from './report/report.component';


@NgModule({
  declarations: [
    LayoutComponent,
    SidebarComponent,
    HeaderComponent,
    DashboardHomeComponent,
    AddPatientComponent,
    DoctorComponent,
    LabTestComponent,
    TestOrderComponent,
    ReportComponent
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class DashboardModule { }
