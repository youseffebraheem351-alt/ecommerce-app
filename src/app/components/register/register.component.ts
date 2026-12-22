import { Component, OnDestroy } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent implements OnDestroy {
  loading = false;
  resmessage = '';
  private sub?: Subscription;

  registerForm = new FormGroup(
    {
      name: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(15)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
      rePassword: new FormControl('', [Validators.required]),
      phone: new FormControl('', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]),
    },
    { validators: confirmPassword },
  );

  constructor(private auth: AuthService, private router: Router, private toastr: ToastrService) {}

  registerUser(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.resmessage = '';
    this.sub = this.auth.signUp(this.registerForm.value as any).subscribe({
      next: (res) => {
        this.loading = false;
        this.toastr.success(res.message || 'Account created, sign in to continue', 'FreshCart');
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        this.loading = false;
        this.resmessage = err?.error?.message ?? err?.error?.errors?.msg ?? 'Could not create the account.';
      },
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}

function confirmPassword(group: AbstractControl) {
  const password = group.get('password')?.value;
  const repeat = group.get('rePassword')?.value;
  return password === repeat ? null : { mismatch: true };
}
