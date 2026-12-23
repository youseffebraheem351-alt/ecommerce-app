import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { Subscription, forkJoin } from 'rxjs';
import { Brand, Category, Product } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductsService } from '../../core/services/products.service';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CarouselModule, RouterLink, FormsModule, ProductCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  brands: Brand[] = [];
  topRated: Product[] = [];
  newest: Product[] = [];
  searchinput = '';
  loading = true;

  private subs = new Subscription();

  constructor(private catalog: CatalogService, private products: ProductsService, private router: Router) {}

  mainslider: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    autoplay: true,
    autoplayTimeout: 4000,
    autoplayHoverPause: true,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
    navText: ['‹', '›'],
    items: 1,
    responsive: {
      0: { items: 1, nav: false, dots: true },
      768: { items: 1, nav: true, dots: false },
    },
    nav: true,
  };

  categoriesOptions: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    autoplay: false,
    pullDrag: false,
    dots: false,
    navSpeed: 700,
    navText: ['‹', '›'],
    responsive: {
      0: { items: 2 },
      500: { items: 3 },
      740: { items: 4 },
      940: { items: 5 },
      1100: { items: 6 },
    },
    nav: true,
  };

  ngOnInit(): void {
    this.subs.add(
      forkJoin({
        categories: this.catalog.getCategories({ limit: 20 }),
        brands: this.catalog.getBrands({ limit: 12 }),
        topRated: this.products.getProducts({ limit: 12, sort: '-ratingsAverage' }),
        newest: this.products.getProducts({ limit: 12, sort: '-createdAt' }),
        productsPage1: this.products.getProducts({ limit: 50, page: 1 }),
        productsPage2: this.products.getProducts({ limit: 50, page: 2 }),
      }).subscribe({
        next: (res) => {
          // Only departments that actually hold products, so a tap never lands on an empty grid.
          const counts = new Map<string, number>();
          [...(res.productsPage1?.data ?? []), ...(res.productsPage2?.data ?? [])].forEach((product) => {
            const id = product?.category?._id;
            if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
          });
          this.categories = (res.categories?.data ?? []).filter((category) => (counts.get(category._id) ?? 0) > 0);
          // Same rule for brands: only the ones with products behind them.
          const brandCounts = new Map<string, number>();
          [...(res.productsPage1?.data ?? []), ...(res.productsPage2?.data ?? [])].forEach((product) => {
            const id = product?.brand?._id;
            if (id) brandCounts.set(id, (brandCounts.get(id) ?? 0) + 1);
          });
          this.brands = (res.brands?.data ?? []).filter((brand) => (brandCounts.get(brand._id) ?? 0) > 0);
          this.topRated = res.topRated?.data ?? [];
          this.newest = res.newest?.data ?? [];
          this.loading = false;
        },
        error: () => (this.loading = false),
      }),
    );
  }

  search(): void {
    this.router.navigate(['/product'], { queryParams: this.searchinput ? { keyword: this.searchinput } : {} });
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
