import { Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { PaymentService } from '../../core/servies5/payment.service';

function matchProductNameValidator(expectedName: string) {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    return control.value === expectedName
      ? null
      : { nameMismatch: true };
  };
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {

  constructor(
    private _ActivatedRoute: ActivatedRoute,
    private _PaymentService: PaymentService
  ) {}

  cartID!: string | null;
  selectedProductName: string = '';

  shipingaddress: FormGroup = new FormGroup({
    details: new FormControl(null, [Validators.required]),

    phone: new FormControl(null, [
      Validators.required,
      Validators.pattern(/^01[0,1,2,5][0-9]{8}$/)
    ]),

    city: new FormControl(null, [
      Validators.required,
      Validators.pattern('^[a-zA-Z\u0600-\u06FF ]+$')
    ]),

    productName: new FormControl(null, [Validators.required])
  });

  ngOnInit(): void {
    this._ActivatedRoute.paramMap.subscribe({
      next: (param) => {
        this.cartID = param.get('cart_id');
        this.selectedProductName = param.get('product_name') || '';

        // ربط validation إن الاسم لازم يطابق المنتج المختار
        this.shipingaddress
          .get('productName')
          ?.setValidators(matchProductNameValidator(this.selectedProductName));

        this.shipingaddress.get('productName')?.updateValueAndValidity();
      }
    });
  }

  payorder(): void {

    // 🔴 حماية إضافية
    if (this.shipingaddress.invalid) {
      this.shipingaddress.markAllAsTouched();
      return;
    }

    console.log(this.shipingaddress.value);

    this._PaymentService.Checkoutsession(
      this.cartID,
      this.shipingaddress.value
    ).subscribe({
      next: (res) => {
        console.log(res.session.url);
        window.open(res.session.url, '_self');
      }
    });
  }
}