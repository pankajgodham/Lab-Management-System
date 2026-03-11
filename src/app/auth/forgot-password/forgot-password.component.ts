import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
emailForm!: FormGroup;
isSubmitting = false;

constructor(
  private fb: FormBuilder,
  private auth: AuthService,
  private router: Router
) {}

ngOnInit() {
  this.emailForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });
}

sendOtp() {
  if (this.emailForm.invalid) return;

  const email = this.emailForm.value.email;

  this.auth.forgotPassword(email).subscribe({
    next: (res) => {
      console.log("API Success");
      console.log("Navigating...");
      this.router.navigate(['auth/verify-otp'], {
        queryParams: { email }
      });
    },
    error: (err) => {
      console.log("API Error", err);
    }
  });
}
}