import { Component, OnDestroy, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Product, Review } from '../../core/models/api';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductsService } from '../../core/services/products.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-prouductdetails',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe, DatePipe, ProductCardComponent],
  templateUrl: './prouductdetails.component.html',
  styleUrl: './prouductdetails.component.css',
})
export class ProuductdetailsComponent implements OnInit, OnDestroy {
  product: Product | null = null;
  reviews: Review[] = [];
  related: Product[] = [];
  reviewPages = 1;
  reviewPage = 1;
  loading = true;
  savingReview = false;
  editingReviewId: string | null = null;
  activeImage = '';
  quantity = 1;

  private subs = new Subscription();

  reviewForm = new FormGroup({
    review: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(500)]),
    rating: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(5)]),
  });

  constructor(
    private route: ActivatedRoute,
    private productsService: ProductsService,
    private cart: CartService,
    public wishlist: WishlistService,
    public auth: AuthService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.subs.add(
      this.route.paramMap.subscribe((params) => {
        const id = params.get('p-id');
        if (!id) return;
        this.quantity = 1;
        this.loadProduct(id);
        this.loadReviews(id);
      }),
    );
  }

  private loadProduct(id: string): void {
    this.loading = true;
    this.subs.add(
      this.productsService.getProduct(id).subscribe({
        next: (res) => {
          this.product = res.data;
          this.activeImage = this.gallery[0] || '';
          this.loading = false;
          this.loadRelated(this.product);
        },
        error: () => (this.loading = false),
      }),
    );
  }

  /** The pictures the API holds, with the cover as the fallback. */
  get gallery(): string[] {
    const images = (this.product?.images ?? []).filter((image) => !!image);
    if (!images.length && this.product?.imageCover) return [this.product.imageCover];
    return images;
  }

  loadReviews(productId: string, page = 1): void {
    this.subs.add(
      this.productsService.getProductReviews(productId, { page, limit: 10 }).subscribe({
        next: (res) => {
          this.reviews = res.data ?? [];
          this.reviewPages = res.metadata?.numberOfPages || 1;
          this.reviewPage = page;
        },
      }),
    );
  }

  /** Other products from the same department, so the page does not end at the reviews. */
  private loadRelated(product: Product | null): void {
    const categoryId = product?.category?._id;
    if (!categoryId) return;
    this.subs.add(
      this.productsService.getProducts({ category: categoryId, limit: 6, sort: '-sold' }).subscribe({
        next: (list) => (this.related = (list.data ?? []).filter((item) => item._id !== product!._id).slice(0, 5)),
      }),
    );
  }

  get stars(): number[] {
    return [1, 2, 3, 4, 5].slice(0, Math.round(this.product?.ratingsAverage || 0));
  }

  get pages(): number[] {
    return Array.from({ length: this.reviewPages }, (_, i) => i + 1);
  }

  get hasDiscount(): boolean {
    const product = this.product;
    return !!product?.priceAfterDiscount && product.priceAfterDiscount < product.price;
  }

  get discountPercent(): number {
    if (!this.product || !this.hasDiscount) return 0;
    return Math.round((1 - (this.product.priceAfterDiscount as number) / this.product.price) * 100);
  }

  get finalPrice(): number {
    if (!this.product) return 0;
    return this.hasDiscount ? (this.product.priceAfterDiscount as number) : this.product.price;
  }

  get maxQuantity(): number {
    return Math.max(1, Math.min(10, this.product?.quantity ?? 1));
  }

  setQuantity(value: number): void {
    const next = Math.trunc(value);
    if (Number.isNaN(next)) return;
    this.quantity = Math.min(this.maxQuantity, Math.max(1, next));
  }

  reviewerName(review: Review): string {
    return typeof review.user === 'string' ? 'Customer' : review.user?.name || 'Customer';
  }

  isMine(review: Review): boolean {
    const id = typeof review.user === 'string' ? review.user : review.user?._id;
    return !!id && id === this.auth.userId;
  }

  addToCart(): void {
    if (!this.product) return;
    this.cart.add(this.product._id).subscribe({
      next: (res) => {
        if (this.quantity > 1) {
          this.cart.updateCount(this.product!._id, this.quantity).subscribe({
            next: (updated) =>
              this.toastr.success(`${this.quantity} added to cart`, 'FreshCart', { timeOut: 2000, closeButton: true }),
            error: () =>
              this.toastr.success(res.message || 'Added to cart', 'FreshCart', { timeOut: 2000, closeButton: true }),
          });
          return;
        }
        this.toastr.success(res.message || 'Added to cart', 'FreshCart', { timeOut: 2000, closeButton: true });
      },
      error: () => this.toastr.error('Could not add this product to the cart', 'FreshCart', { timeOut: 2500 }),
    });
  }

  toggleWishlist(): void {
    if (!this.product) return;
    const onList = this.wishlist.has(this.product._id);
    (onList ? this.wishlist.remove(this.product._id) : this.wishlist.add(this.product._id)).subscribe({
      next: (res) => this.toastr.info(res.message || 'Wishlist updated', 'FreshCart', { timeOut: 2000 }),
    });
  }

  submitReview(): void {
    if (!this.product) return;
    if (this.reviewForm.invalid) {
      this.reviewForm.markAllAsTouched();
      return;
    }
    this.savingReview = true;
    const value = { review: this.reviewForm.value.review!, rating: Number(this.reviewForm.value.rating) };
    const request = this.editingReviewId
      ? this.productsService.updateReview(this.editingReviewId, value)
      : this.productsService.addReview(this.product._id, value);

    request.subscribe({
      next: () => {
        this.toastr.success(this.editingReviewId ? 'Review updated' : 'Thanks for your review', 'FreshCart');
        this.savingReview = false;
        this.editingReviewId = null;
        this.reviewForm.reset({ review: '', rating: 5 });
        this.loadReviews(this.product!._id);
        this.loadProduct(this.product!._id);
      },
      error: () => (this.savingReview = false),
    });
  }

  editReview(review: Review): void {
    this.editingReviewId = review._id;
    this.reviewForm.setValue({ review: review.review, rating: review.rating });
    if (typeof document !== 'undefined') {
      document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  cancelEdit(): void {
    this.editingReviewId = null;
    this.reviewForm.reset({ review: '', rating: 5 });
  }

  deleteReview(review: Review): void {
    this.productsService.deleteReview(review._id).subscribe({
      next: () => {
        this.toastr.success('Review deleted', 'FreshCart');
        this.loadReviews(this.product!._id);
        this.loadProduct(this.product!._id);
      },
    });
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
