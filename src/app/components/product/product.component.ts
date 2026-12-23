import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { Brand, Category, Product, Subcategory } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductsService } from '../../core/services/products.service';
import { ProductCardComponent } from '../product-card/product-card.component';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [FormsModule, RouterLink, ProductCardComponent],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css',
})
export class ProductComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  categories: Category[] = [];
  subcategories: Subcategory[] = [];
  brands: Brand[] = [];

  keyword = '';
  categoryId = '';
  subcategoryId = '';
  brandId = '';
  sort = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  page = 1;
  numberOfPages = 1;
  total = 0;
  loading = false;

  private subs = new Subscription();
  /** How many products each department and each leaf actually holds, so empty ones are not offered. */
  private categoryCounts = new Map<string, number>();
  private subcategoryCounts = new Map<string, number>();

  constructor(
    private productsService: ProductsService,
    private catalog: CatalogService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.subs.add(
      forkJoin({
        categories: this.catalog.getCategories({ limit: 40 }),
        productsPage1: this.productsService.getProducts({ limit: 50, page: 1 }),
        productsPage2: this.productsService.getProducts({ limit: 50, page: 2 }),
      }).subscribe({
        next: (res) => {
          const counts = new Map<string, number>();
          const subCounts = new Map<string, number>();
          [...(res.productsPage1?.data ?? []), ...(res.productsPage2?.data ?? [])].forEach((product) => {
            const categoryId = product?.category?._id;
            if (categoryId) counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
            (product.subcategory ?? []).forEach((sub) => {
              const key = typeof sub === 'string' ? sub : sub?._id;
              if (key) subCounts.set(key, (subCounts.get(key) ?? 0) + 1);
            });
          });
          this.categoryCounts = counts;
          this.subcategoryCounts = subCounts;
          this.categories = (res.categories?.data ?? []).filter((category) => (counts.get(category._id) ?? 0) > 0);
          this.loadSubcategories();
        },
      }),
    );
    this.subs.add(this.catalog.getBrands({ limit: 60 }).subscribe({ next: (res) => (this.brands = res.data ?? []) }));

    this.subs.add(
      this.route.queryParamMap.subscribe((params) => {
        this.keyword = params.get('keyword') ?? '';
        this.categoryId = params.get('category') ?? '';
        this.subcategoryId = params.get('subcategory') ?? '';
        this.brandId = params.get('brand') ?? '';
        this.sort = params.get('sort') ?? '';
        this.page = Math.max(1, Math.trunc(Number(params.get('page') ?? 1)) || 1);
        this.minPrice = readPrice(params.get('minPrice'));
        this.maxPrice = readPrice(params.get('maxPrice'));
        this.loadSubcategories();
        this.loadProducts();
      }),
    );
  }

  private loadSubcategories(): void {
    const params = this.categoryId ? { category: this.categoryId, limit: 60 } : { limit: 60 };
    this.subs.add(
      this.catalog.getSubcategories(params).subscribe({
        next: (res) => {
          const rows = res.data ?? [];
          // Before the counts arrive there is nothing to filter by, so the list stays whole.
          this.subcategories = this.subcategoryCounts.size
            ? rows.filter((sub) => (this.subcategoryCounts.get(sub._id) ?? 0) > 0)
            : rows;
        },
      }),
    );
  }

  private loadProducts(): void {
    this.loading = true;

    // The API has no keyword search, so a search reads the catalogue and filters it here.
    const query = this.keyword
      ? { limit: 100, page: 1, sort: this.sort || undefined, category: this.categoryId || undefined, subcategory: this.subcategoryId || undefined, brand: this.brandId || undefined }
      : {
          limit: PAGE_SIZE,
          page: this.page,
          sort: this.sort || undefined,
          category: this.categoryId || undefined,
          subcategory: this.subcategoryId || undefined,
          brand: this.brandId || undefined,
          minPrice: this.minPrice ?? undefined,
          maxPrice: this.maxPrice ?? undefined,
        };

    this.subs.add(
      this.productsService.getProducts(query).subscribe({
        next: (res) => {
          let items = res.data ?? [];
          if (this.keyword) {
            const needle = this.keyword.trim().toLowerCase();
            items = items.filter(
              (p) =>
                p.title?.toLowerCase().includes(needle) ||
                p.category?.name?.toLowerCase().includes(needle) ||
                p.brand?.name?.toLowerCase().includes(needle),
            );
            if (this.minPrice != null) items = items.filter((p) => p.price >= this.minPrice!);
            if (this.maxPrice != null) items = items.filter((p) => p.price <= this.maxPrice!);
            this.numberOfPages = 1;
          } else {
            this.numberOfPages = res.metadata?.numberOfPages || 1;
          }
          this.total = this.keyword ? items.length : res.results ?? items.length;
          this.products = items;
          this.loading = false;
        },
        error: () => (this.loading = false),
      }),
    );
  }

  /** Applies the filters to the URL, so a filtered page can be shared and reloaded. */
  applyFilters(resetPage = true): void {
    this.router.navigate(['/product'], {
      queryParams: {
        keyword: this.keyword || null,
        category: this.categoryId || null,
        subcategory: this.subcategoryId || null,
        brand: this.brandId || null,
        sort: this.sort || null,
        minPrice: this.minPrice,
        maxPrice: this.maxPrice,
        page: resetPage ? null : this.page,
      },
    });
  }

  onCategoryChange(): void {
    this.subcategoryId = '';
    this.applyFilters();
  }

  onPriceChange(): void {
    this.applyFilters();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.numberOfPages) return;
    this.router.navigate(['/product'], {
      queryParams: {
        keyword: this.keyword || null,
        category: this.categoryId || null,
        subcategory: this.subcategoryId || null,
        brand: this.brandId || null,
        sort: this.sort || null,
        minPrice: this.minPrice,
        maxPrice: this.maxPrice,
        page: page > 1 ? page : null,
      },
    });
  }

  clearFilters(): void {
    this.keyword = '';
    this.categoryId = '';
    this.subcategoryId = '';
    this.brandId = '';
    this.sort = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.router.navigate(['/product']);
  }

  get pages(): number[] {
    return Array.from({ length: this.numberOfPages }, (_, i) => i + 1);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}

function readPrice(value: string | null): number | null {
  if (value === null || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}
