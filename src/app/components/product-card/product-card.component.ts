import { Component, Input } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Product } from '../../core/models/api';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';

/** One product tile, shared by every listing so they all behave the same way. */
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, UpperCasePipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  constructor(
    private cart: CartService,
    public wishlist: WishlistService,
    public auth: AuthService,
    private toastr: ToastrService,
    private router: Router,
  ) {}

  stars(rating: number): number[] {
    return [1, 2, 3, 4, 5].slice(0, Math.round(rating || 0));
  }

  addToCart(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    if (!this.auth.isLoggedIn) {
      this.router.navigateByUrl('/Register');
      return;
    }
    this.cart.add(this.product._id).subscribe({
      next: (res) => this.toastr.success(res.message || 'Added to cart', 'FreshCart', { timeOut: 2000, closeButton: true }),
    });
  }

  toggleWishlist(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    if (!this.auth.isLoggedIn) {
      this.router.navigateByUrl('/Register');
      return;
    }
    const onList = this.wishlist.has(this.product._id);
    const request = onList ? this.wishlist.remove(this.product._id) : this.wishlist.add(this.product._id);
    request.subscribe({
      next: (res) => this.toastr.info(res.message || (onList ? 'Removed from wishlist' : 'Added to wishlist'), 'FreshCart', { timeOut: 2000 }),
    });
  }
}
