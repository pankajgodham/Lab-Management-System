import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('./auth/auth.module').then((m) => m.AuthModule),
  },

  {
    path: 'doctor',
    canActivate: [RoleGuard],          // ← removed AuthGuard, RoleGuard handles auth
    data: { roles: ['Doctor'] },
    loadChildren: () =>
      import('./features/doctor/doctor.module').then((m) => m.DoctorModule),
  },

  {
    path: 'dashboard',
    canActivate: [RoleGuard],         
    data: { roles: ['Receptionist', 'LabAssistant','Technician'] },
    loadChildren: () =>
      import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
  },

  {
    path: 'dashboard/admin',
    canActivate: [RoleGuard],          // ← removed AuthGuard
    data: { roles: ['Admin'] },
    loadChildren: () =>
      import('./admin/admin.module').then((m) => m.AdminModule),
  },

  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },

  {
    path: '**',
    redirectTo: 'auth/login',
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}  