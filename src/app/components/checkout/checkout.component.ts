import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Address, Cart, ShippingAddress } from '../../core/models/api';
import { AddressService } from '../../core/services/address.service';
import { CartService } from '../../core/services/cart.service';
import { OrdersService } from '../../core/services/orders.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit, OnDestroy {
  cartId: string | null = null;
  cart: Cart | null = null;
  addresses: Address[] = [];
  selectedAddressId: string | null = null;
  useNewAddress = false;
  paymentMethod: 'cash' | 'card' = 'cash';
  placing = false;

  private subs = new Subscription();

  addressForm = new FormGroup({
    name: new FormControl('Home', [Validators.required]),
    details: new FormControl('', [Validators.required, Validators.minLength(5)]),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]),
    city: new FormControl('', [Validators.required]),
    postalCode: new FormControl(''),
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cartService: CartService,
    private addressService: AddressService,
    private orders: OrdersService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.cartId = this.route.snapshot.paramMap.get('cart_id');
    this.loadCart();
    this.loadAddresses();
  }

  private loadCart(): void {
    this.subs.add(
      this.cartService.getCart().subscribe({
        next: (res) => (this.cart = res.data),
        error: () => this.router.navigateByUrl('/cart'),
      }),
    );
  }

  private loadAddresses(): void {
    this.subs.add(
      this.addressService.list().subscribe({
        next: (res) => {
          this.addresses = res.data ?? [];
          if (this.addresses.length) this.selectedAddressId = this.addresses[0]._id;
          else this.useNewAddress = true;
        },
        error: () => (this.useNewAddress = true),
      }),
    );
  }

  get total(): number {
    return this.cart?.totalAfterDiscount ?? this.cart?.totalCartPrice ?? 0;
  }

  /** The address sent with the order: the saved one that was picked, or the new one typed in. */
  private shippingAddress(): ShippingAddress | null {
    if (!this.useNewAddress && this.selectedAddressId) {
      const saved = this.addresses.find((a) => a._id === this.selectedAddressId);
      if (saved) {
        return { details: saved.details, phone: saved.phone, city: saved.city, postalCode: saved.postalCode };
      }
    }

    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return null;
    }
    const value = this.addressForm.value;
    return {
      details: value.details!,
      phone: value.phone!,
      city: value.city!,
      postalCode: value.postalCode || undefined,
    };
  }

  placeOrder(): void {
    if (!this.cartId) return;
    const address = this.shippingAddress();
    if (!address) return;

    this.placing = true;

    if (this.paymentMethod === 'card') {
      const returnUrl = `${window.location.origin}/order-success/card`;
      this.orders.createCardSession(this.cartId, address, returnUrl).subscribe({
        next: (res) => {
          this.placing = false;
          if (res?.session?.url) window.location.href = res.session.url;
        },
        error: () => (this.placing = false),
      });
      return;
    }

    this.orders.createCashOrder(this.cartId, address).subscribe({
      next: (res) => {
        this.placing = false;
        this.cartService.refresh();
        this.toastr.success('Order placed', 'FreshCart');
        this.router.navigate(['/order-success', res.data?._id ?? 'cash']);
      },
      error: () => (this.placing = false),
    });
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
