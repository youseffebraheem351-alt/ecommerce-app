import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Category } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductsService } from '../../core/services/products.service';

/** One department plus how many products it actually holds. */
interface CategoryRow extends Category {
  count: number | null;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})
export class CategoriesComponent implements OnInit {
  categories: CategoryRow[] = [];
  loading = true;

  constructor(private catalog: CatalogService, private productsService: ProductsService) {}

  ngOnInit(): void {
    this.catalog.getCategories({ limit: 40 }).subscribe({
      next: (res) => {
        this.categories = (res.data ?? []).map((category) => ({ ...category, count: null }));
        this.loading = false;
        this.loadCounts();
      },
      error: () => (this.loading = false),
    });
  }

  /**
   * The catalogue is small, so a couple of product pages hold all of it; counting from
   * them tells a shopper which departments have something behind the card.
   */
  private loadCounts(): void {
    this.productsService.getProducts({ page: 1, limit: 50 }).subscribe({
      next: (first) => {
        const pages = Math.min(4, first.metadata?.numberOfPages ?? 1);
        const rest = [];
        for (let page = 2; page <= pages; page++) {
          rest.push(this.productsService.getProducts({ page, limit: 50 }));
        }
        if (!rest.length) {
          this.applyCounts(first.data ?? []);
          return;
        }
        forkJoin(rest).subscribe({
          next: (results) => this.applyCounts([...(first.data ?? []), ...results.flatMap((res) => res.data ?? [])]),
          error: () => this.applyCounts(first.data ?? []),
        });
      },
      error: () => {
        /* The cards still work without a count. */
      },
    });
  }

  /** A department whose image cannot load shows the card frame instead of a broken icon. */
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.visibility = 'hidden';
  }

  private applyCounts(products: { category?: Category }[]): void {
    const counts = new Map<string, number>();
    products.forEach((product) => {
      const id = product?.category?._id;
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    });
    // A department with nothing behind it would only lead to an empty grid, so it is left out.
    this.categories = this.categories
      .map((category) => ({ ...category, count: counts.get(category._id) ?? 0 }))
      .filter((category) => (category.count ?? 0) > 0);
  }
}
