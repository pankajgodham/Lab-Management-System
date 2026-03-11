import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent {
passwordForm!: FormGroup;
email = '';

constructor(
  private fb: FormBuilder,
  private route: ActivatedRoute,
  private router: Router,
  private auth: AuthService
) {}

ngOnInit() {
  this.email = this.route.snapshot.queryParamMap.get('email') || '';

  this.passwordForm = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  });
}

resetPassword() {
  if (this.passwordForm.invalid) return;

  const { password, confirmPassword } = this.passwordForm.value;

  if (password !== confirmPassword) return;

  this.auth.resetPassword(this.email, password)
    .subscribe({
      next: () => {
        alert('Password Updated Successfully');
        this.router.navigate(['/auth/login']);
      }
    });
}

}
