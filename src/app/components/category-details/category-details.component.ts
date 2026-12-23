import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Category, Product, Subcategory } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductsService } from '../../core/services/products.service';
import { ProductCardComponent } from '../product-card/product-card.component';

const PAGE_SIZE = 12;
/** The products endpoint returns at most 50 items a page, which is enough for one department. */
const SCAN_LIMIT = 50;

interface SubcategoryRow {
  _id: string;
  name: string;
  count: number;
}

@Component({
  selector: 'app-category-details',
  standalone: true,
  imports: [RouterLink, FormsModule, ProductCardComponent],
  templateUrl: './category-details.component.html',
  styleUrl: './category-details.component.css',
})
export class CategoryDetailsComponent implements OnInit, OnDestroy {
  category: Category | null = null;
  subcategories: SubcategoryRow[] = [];
  products: Product[] = [];
  page = 1;
  numberOfPages = 1;
  total = 0;
  loading = true;
  missing = false;
  sort = '';

  private categoryId = '';
  subcategoryId = '';
  private subs = new Subscription();

  constructor(private route: ActivatedRoute, private catalog: CatalogService, private productsService: ProductsService) {}

  ngOnInit(): void {
    this.subs.add(
      this.route.paramMap.subscribe((params) => {
        const id = params.get('id');
        if (!id || id === this.categoryId) return;
        this.categoryId = id;
        this.page = 1;
        this.subcategoryId = '';
        this.loadCategory(id);
        this.loadSubcategories(id);
        this.loadProducts(id);
      }),
    );
  }

  private loadCategory(id: string): void {
    this.subs.add(
      this.catalog.getCategory(id).subscribe({
        next: (res) => {
          this.category = res.data;
          this.missing = !res.data;
        },
        error: () => {
          this.category = null;
          this.missing = true;
        },
      }),
    );
  }

  /**
   * The subcategories of one department, each with how many products it actually holds.
   * The nested subcategory route answers empty, so the collection is filtered instead,
   * and the counts come from the department's own product list.
   */
  private loadSubcategories(id: string): void {
    this.subs.add(
      this.catalog.getSubcategories({ category: id, limit: 60 }).subscribe({
        next: (res) => {
          const rows = res.data ?? [];
          this.subs.add(
            this.productsService.getProducts({ category: id, limit: SCAN_LIMIT }).subscribe({
              next: (products) => {
                const counts = new Map<string, number>();
                (products.data ?? []).forEach((product) => {
                  (product.subcategory ?? []).forEach((sub) => {
                    const key = typeof sub === 'string' ? sub : sub?._id;
                    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
                  });
                });
                this.subcategories = rows
                  .map((sub) => ({
                    _id: sub._id,
                    name: sub.name,
                    count: counts.get(sub._id) ?? 0,
                  }))
                  .filter((sub) => sub.count > 0);
              },
              error: () => (this.subcategories = rows.map((sub) => ({ _id: sub._id, name: sub.name, count: 0 }))),
            }),
          );
        },
        error: () => (this.subcategories = []),
      }),
    );
  }

  loadProducts(id: string, page = 1): void {
    this.loading = true;
    this.subs.add(
      this.productsService
        .getProducts({
          category: id,
          subcategory: this.subcategoryId || undefined,
          page,
          limit: PAGE_SIZE,
          sort: this.sort || '-sold',
        })
        .subscribe({
          next: (res) => {
            this.products = res.data ?? [];
            this.total = res.results ?? this.products.length;
            this.numberOfPages = res.metadata?.numberOfPages || 1;
            this.page = page;
            this.loading = false;
          },
          error: () => {
            this.products = [];
            this.total = 0;
            this.numberOfPages = 1;
            this.loading = false;
          },
        }),
    );
  }

  applySort(): void {
    this.loadProducts(this.categoryId, 1);
  }

  pickSubcategory(id: string): void {
    if (this.subcategoryId === id) return;
    this.subcategoryId = id;
    this.loadProducts(this.categoryId, 1);
  }

  get subcategoryName(): string {
    return this.subcategories.find((sub) => sub._id === this.subcategoryId)?.name ?? '';
  }

  get pages(): number[] {
    return Array.from({ length: this.numberOfPages }, (_, i) => i + 1);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
