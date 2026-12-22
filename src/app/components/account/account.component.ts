import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Address } from '../../core/models/api';
import { AddressService } from '../../core/services/address.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css',
})
export class AccountComponent implements OnInit, OnDestroy {
  addresses: Address[] = [];
  savingProfile = false;
  savingPassword = false;
  savingAddress = false;

  private subs = new Subscription();

  profileForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(15)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.pattern(/^01[0125][0-9]{8}$/)]),
  });

  passwordForm = new FormGroup({
    currentPassword: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    rePassword: new FormControl('', [Validators.required]),
  });

  addressForm = new FormGroup({
    name: new FormControl('Home', [Validators.required]),
    details: new FormControl('', [Validators.required, Validators.minLength(5)]),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]),
    city: new FormControl('', [Validators.required]),
  });

  constructor(private auth: AuthService, private addressService: AddressService, private toastr: ToastrService) {}

  ngOnInit(): void {
    const user = this.auth.user;
    if (user) {
      this.profileForm.patchValue({ name: user.name, email: user.email, phone: user.phone ?? '' });
    }
    this.loadAddresses();
  }

  loadAddresses(): void {
    this.subs.add(this.addressService.list().subscribe({ next: (res) => (this.addresses = res.data ?? []) }));
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.savingProfile = true;
    const value = this.profileForm.value;
    this.subs.add(
      this.auth
        .updateMe({ name: value.name!, email: value.email!, phone: value.phone || undefined })
        .subscribe({
          next: () => {
            this.savingProfile = false;
            this.toastr.success('Your details were updated', 'FreshCart');
          },
          error: () => (this.savingProfile = false),
        }),
    );
  }

  savePassword(): void {
    const value = this.passwordForm.value;
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    if (value.password !== value.rePassword) {
      this.toastr.error('The two passwords do not match', 'FreshCart');
      return;
    }
    this.savingPassword = true;
    this.subs.add(
      this.auth
        .changePassword({ currentPassword: value.currentPassword!, password: value.password!, rePassword: value.rePassword! })
        .subscribe({
          next: () => {
            this.savingPassword = false;
            this.passwordForm.reset();
            this.toastr.success('Your password was changed', 'FreshCart');
          },
          error: () => (this.savingPassword = false),
        }),
    );
  }

  addAddress(): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    this.savingAddress = true;
    this.subs.add(
      this.addressService.add(this.addressForm.value as any).subscribe({
        next: (res) => {
          this.addresses = res.data ?? [];
          this.savingAddress = false;
          this.addressForm.reset({ name: 'Home', details: '', phone: '', city: '' });
          this.toastr.success('Address saved', 'FreshCart');
        },
        error: () => (this.savingAddress = false),
      }),
    );
  }

  removeAddress(id: string): void {
    this.subs.add(
      this.addressService.remove(id).subscribe({
        next: (res) => {
          this.addresses = res.data ?? this.addresses.filter((a) => a._id !== id);
          this.toastr.info('Address removed', 'FreshCart', { timeOut: 2000 });
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
