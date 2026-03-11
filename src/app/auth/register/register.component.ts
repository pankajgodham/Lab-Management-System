import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html'
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['Receptionist', Validators.required]
    });
  }

  register() {
    if (this.registerForm.invalid) {
      this.toastr.error('Please fill all required fields');
      return;
    }

    this.isSubmitting = true;

    this.auth.register(this.registerForm.value).subscribe({
      next: () => {
        this.toastr.success('User registered successfully');

        this.registerForm.reset({ role: 'Receptionist' });
        this.isSubmitting = false;

        
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 1500);
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Registration failed');
        this.isSubmitting = false;
      }
    });
  }
}
