import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DoctorRoutingModule } from './doctor-routing.module';
import { DoctorDashboardComponent } from './doctor-dashboard/doctor-dashboard.component';
import { FormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    DoctorDashboardComponent
  ],
  imports: [
   CommonModule,
    FormsModule,        // required for ngModel
    DoctorRoutingModule
  ]
})
export class DoctorModule { }
