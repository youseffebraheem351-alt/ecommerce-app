import { Component, OnDestroy, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { Product, Review } from '../../core/models/api';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductsService } from '../../core/services/products.service';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-prouductdetails',
  standalone: true,
  imports: [CarouselModule, ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './prouductdetails.component.html',
  styleUrl: './prouductdetails.component.css',
})
export class ProuductdetailsComponent implements OnInit, OnDestroy {
  product: Product | null = null;
  reviews: Review[] = [];
  reviewPages = 1;
  reviewPage = 1;
  loading = true;
  savingReview = false;
  editingReviewId: string | null = null;

  private subs = new Subscription();

  imagesOptions: OwlOptions = {
    loop: false,
    autoplay: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
    navText: ['', ''],
    responsive: { 0: { items: 1 }, 400: { items: 2 }, 740: { items: 3 }, 940: { items: 4 } },
    nav: false,
  };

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
          this.loading = false;
        },
        error: () => (this.loading = false),
      }),
    );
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

  get stars(): number[] {
    return [1, 2, 3, 4, 5].slice(0, Math.round(this.product?.ratingsAverage || 0));
  }

  get pages(): number[] {
    return Array.from({ length: this.reviewPages }, (_, i) => i + 1);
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
      next: (res) => this.toastr.success(res.message || 'Added to cart', 'FreshCart', { timeOut: 2000, closeButton: true }),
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
