import { Component, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnDestroy {
  loading = false;
  resmessage = '';
  private sub?: Subscription;

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastr: ToastrService,
  ) {}

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.resmessage = '';
    this.sub = this.auth.signIn({ email: this.loginForm.value.email!, password: this.loginForm.value.password! }).subscribe({
      next: (res) => {
        this.loading = false;
        this.toastr.success(res.message || 'Welcome back', 'FreshCart');
        this.router.navigateByUrl('/home');
      },
      error: (err) => {
        this.loading = false;
        this.resmessage = err?.error?.message ?? 'Could not sign you in.';
      },
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
