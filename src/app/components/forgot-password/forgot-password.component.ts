import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../core/services/auth.service';

/** The three steps the API asks for: email, the code it sends, then the new password. */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css',
})
export class ForgotPasswordComponent {
  step = 1;
  email = '';
  busy = false;
  errorMessage = '';

  emailForm = new FormGroup({ email: new FormControl('', [Validators.required, Validators.email]) });
  codeForm = new FormGroup({ resetCode: new FormControl('', [Validators.required, Validators.minLength(4)]) });
  passwordForm = new FormGroup({
    newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required]),
  });

  constructor(private auth: AuthService, private router: Router, private toastr: ToastrService) {}

  sendCode(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    this.busy = true;
    this.errorMessage = '';
    this.email = this.emailForm.value.email!;
    this.auth.forgotPassword(this.email).subscribe({
      next: () => {
        this.busy = false;
        this.step = 2;
        this.toastr.success('A reset code was sent to your email', 'FreshCart');
      },
      error: (err) => {
        this.busy = false;
        this.errorMessage = err?.error?.message ?? 'Could not send the code.';
      },
    });
  }

  checkCode(): void {
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      return;
    }
    this.busy = true;
    this.errorMessage = '';
    this.auth.verifyResetCode(this.codeForm.value.resetCode!).subscribe({
      next: () => {
        this.busy = false;
        this.step = 3;
      },
      error: (err) => {
        this.busy = false;
        this.errorMessage = err?.error?.message ?? 'That code is not right.';
      },
    });
  }

  savePassword(): void {
    const value = this.passwordForm.value;
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    if (value.newPassword !== value.confirmPassword) {
      this.errorMessage = 'The two passwords do not match.';
      return;
    }
    this.busy = true;
    this.errorMessage = '';
    this.auth.resetPassword(this.email, value.newPassword!).subscribe({
      next: () => {
        this.busy = false;
        this.toastr.success('Your password was reset, sign in with the new one', 'FreshCart');
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        this.busy = false;
        this.errorMessage = err?.error?.message ?? 'Could not reset the password.';
      },
    });
  }
}
