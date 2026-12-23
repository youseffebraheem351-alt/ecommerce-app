import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Category, Subcategory } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductsService } from '../../core/services/products.service';

/** The products endpoint returns at most 50 items a page, which covers one department here. */
const SCAN_LIMIT = 50;

@Component({
  selector: 'app-subcategories',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './subcategories.component.html',
  styleUrl: './subcategories.component.css',
})
export class SubcategoriesComponent implements OnInit {
  groups: { category: Category | null; items: Subcategory[] }[] = [];
  loading = true;

  constructor(private catalog: CatalogService, private productsService: ProductsService) {}

  /**
   * Only subcategories that actually hold products are listed, and only for departments
   * that hold products, so a chip never leads to an empty grid. The counts come from
   * each department's own product list.
   */
  ngOnInit(): void {
    this.catalog.getCategories({ limit: 40 }).subscribe({
      next: (categories) => {
        const list = categories.data ?? [];
        if (!list.length) {
          this.loading = false;
          return;
        }
        let pending = list.length;
        const done = () => {
          if (--pending > 0) return;
          this.groups.sort((a, b) => (a.category?.name ?? '').localeCompare(b.category?.name ?? ''));
          this.loading = false;
        };
        list.forEach((category) => {
          forkJoin({
            subs: this.catalog.getSubcategories({ category: category._id, limit: 60 }),
            products: this.productsService.getProducts({ category: category._id, limit: SCAN_LIMIT }),
          }).subscribe({
            next: ({ subs, products }) => {
              const counts = new Map<string, number>();
              (products.data ?? []).forEach((product) => {
                (product.subcategory ?? []).forEach((sub) => {
                  const key = typeof sub === 'string' ? sub : sub?._id;
                  if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
                });
              });
              const items = (subs.data ?? []).filter((sub) => (counts.get(sub._id) ?? 0) > 0);
              if (items.length) this.groups.push({ category, items });
              done();
            },
            error: () => done(),
          });
        });
      },
      error: () => (this.loading = false),
    });
  }
}
