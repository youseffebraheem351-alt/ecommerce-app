import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Product } from '../../core/models/api';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css',
})
export class WishlistComponent implements OnInit {
  products: Product[] = [];
  loading = true;

  constructor(private wishlist: WishlistService, private cart: CartService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.wishlist.getWishlist().subscribe({
      next: (res) => {
        this.products = res.data ?? [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  remove(product: Product): void {
    this.wishlist.remove(product._id).subscribe({
      next: () => {
        this.products = this.products.filter((p) => p._id !== product._id);
        this.toastr.info('Removed from wishlist', 'FreshCart', { timeOut: 2000 });
      },
    });
  }

  addToCart(product: Product): void {
    this.cart.add(product._id).subscribe({
      next: (res) => this.toastr.success(res.message || 'Added to cart', 'FreshCart', { timeOut: 2000 }),
    });
  }
}
