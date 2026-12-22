import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Cart } from '../../core/models/api';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent implements OnInit, OnDestroy {
  cart: Cart | null = null;
  loading = true;
  couponName = '';
  applyingCoupon = false;

  private subs = new Subscription();

  constructor(private cartService: CartService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.subs.add(
      this.cartService.getCart().subscribe({
        next: (res) => {
          this.cart = res.data;
          this.loading = false;
        },
        error: () => {
          this.cart = null;
          this.loading = false;
        },
      }),
    );
  }

  updateCount(productId: string | undefined, count: number): void {
    if (!productId || count < 1) return;
    this.subs.add(
      this.cartService.updateCount(productId, count).subscribe({
        next: (res) => (this.cart = res.data),
      }),
    );
  }

  remove(productId: string | undefined): void {
    if (!productId) return;
    this.subs.add(
      this.cartService.remove(productId).subscribe({
        next: (res) => {
          this.cart = res.data;
          this.toastr.info('Item removed', 'FreshCart', { timeOut: 2000 });
        },
      }),
    );
  }

  clear(): void {
    this.subs.add(
      this.cartService.clear().subscribe({
        next: () => {
          this.cart = null;
          this.toastr.info('Cart cleared', 'FreshCart', { timeOut: 2000 });
        },
      }),
    );
  }

  applyCoupon(): void {
    if (!this.couponName.trim()) return;
    this.applyingCoupon = true;
    this.subs.add(
      this.cartService.applyCoupon(this.couponName.trim()).subscribe({
        next: (res) => {
          this.cart = res.data;
          this.applyingCoupon = false;
          this.toastr.success('Coupon applied', 'FreshCart', { timeOut: 2000 });
        },
        error: () => (this.applyingCoupon = false),
      }),
    );
  }

  get total(): number {
    return this.cart?.totalAfterDiscount ?? this.cart?.totalCartPrice ?? 0;
  }

  get discount(): number {
    if (!this.cart?.totalAfterDiscount) return 0;
    return (this.cart.totalCartPrice ?? 0) - this.cart.totalAfterDiscount;
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
