import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-verify-otp',
  templateUrl: './verify-otp.component.html',
  styleUrls: ['./verify-otp.component.css']
})
export class VerifyOtpComponent {
otpForm!: FormGroup;
email = '';

constructor(
  private fb: FormBuilder,
  private route: ActivatedRoute,
  private router: Router,
  private auth: AuthService
) {}

ngOnInit() {
  this.email = this.route.snapshot.queryParamMap.get('email') || '';

  this.otpForm = this.fb.group({
    otp: ['', [Validators.required, Validators.minLength(6)]]
  });
}

verifyOtp() {
  if (this.otpForm.invalid) return;

  this.auth.verifyOtp(this.email, this.otpForm.value.otp)
    .subscribe({
      next: () => {
        this.router.navigate(['/auth/reset-password'], {
          queryParams: { email: this.email }
        });
      }
    });
}}