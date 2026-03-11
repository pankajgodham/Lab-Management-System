import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TokenService } from 'src/app/core/services/token.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {

  loginForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private tokenService: TokenService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
  this.loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  
  const role = this.tokenService.getRole();
  if (role) {
    this.redirectByRole(role);
    return;
  }

  
  this.auth.checkAuth().subscribe(isAuth => {
    if (isAuth) {
      const role = this.tokenService.getRole();
      if (role) this.redirectByRole(role);
    }
  });
}

redirectByRole(role: string) {
  if (role === 'Doctor') this.router.navigate(['/doctor']);
  else if (role === 'Admin') this.router.navigate(['/dashboard/admin']);
  else if (role === 'Receptionist' || role === 'LabAssistant' || role === 'Technician') {
    this.router.navigate(['/dashboard']);
  }
 
}

login() {
  if (this.loginForm.invalid) {
    this.toastr.error('Please enter valid credentials');
    return;
  }

  this.isSubmitting = true;

  this.auth.login(this.loginForm.value).subscribe({
    next: () => {
      this.auth.getMe().subscribe({
        next: (user: any) => {
          this.tokenService.setUser(user);
          this.toastr.success('Login successful');
          this.isSubmitting = false;
          this.redirectByRoleStrict(user.role); 
        },
        error: () => {
          this.toastr.error('Failed to load user info');
          this.isSubmitting = false;
        }
      });
    },
    error: (err) => {
      this.toastr.error(err.error?.message || 'Invalid credentials');
      this.isSubmitting = false;
    }
  });
}

redirectByRoleStrict(role: string) {
  if (role === 'Doctor') this.router.navigate(['/doctor']);
  else if (role === 'Admin') this.router.navigate(['/dashboard/admin']);
  else if (role === 'Receptionist' || role === 'LabAssistant' || role === 'Technician') {
    this.router.navigate(['/dashboard']);
  }
  else this.toastr.error('Unknown role: ' + role);
}
}