import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription, switchMap } from 'rxjs';
import { Category, Product, Subcategory } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductsService } from '../../core/services/products.service';
import { ProductCardComponent } from '../product-card/product-card.component';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-category-details',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  templateUrl: './category-details.component.html',
  styleUrl: './category-details.component.css',
})
export class CategoryDetailsComponent implements OnInit, OnDestroy {
  category: Category | null = null;
  subcategories: Subcategory[] = [];
  products: Product[] = [];
  page = 1;
  numberOfPages = 1;
  total = 0;
  loading = true;

  private subs = new Subscription();

  constructor(private route: ActivatedRoute, private catalog: CatalogService, private productsService: ProductsService) {}

  ngOnInit(): void {
    this.subs.add(
      this.route.paramMap.subscribe((params) => {
        const id = params.get('id');
        if (!id) return;
        this.page = 1;
        this.loadCategory(id);
        this.loadSubcategories(id);
        this.loadProducts(id);
      }),
    );
  }

  private loadCategory(id: string): void {
    this.subs.add(this.catalog.getCategory(id).subscribe({ next: (res) => (this.category = res.data) }));
  }

  private loadSubcategories(id: string): void {
    // The category's own subcategory route answers empty, so the list is filtered instead.
    this.subs.add(
      this.catalog.getSubcategories({ category: id, limit: 60 }).subscribe({ next: (res) => (this.subcategories = res.data ?? []) }),
    );
  }

  loadProducts(id: string, page = 1): void {
    this.loading = true;
    this.subs.add(
      this.productsService.getProducts({ category: id, page, limit: PAGE_SIZE, sort: '-sold' }).subscribe({
        next: (res) => {
          this.products = res.data ?? [];
          this.total = res.results ?? this.products.length;
          this.numberOfPages = res.metadata?.numberOfPages || 1;
          this.page = page;
          this.loading = false;
        },
        error: () => (this.loading = false),
      }),
    );
  }

  get pages(): number[] {
    return Array.from({ length: this.numberOfPages }, (_, i) => i + 1);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
