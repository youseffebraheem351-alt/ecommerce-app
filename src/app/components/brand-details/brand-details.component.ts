import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Brand, Product } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductsService } from '../../core/services/products.service';
import { ProductCardComponent } from '../product-card/product-card.component';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-brand-details',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  templateUrl: './brand-details.component.html',
  styleUrl: './brand-details.component.css',
})
export class BrandDetailsComponent implements OnInit, OnDestroy {
  brand: Brand | null = null;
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
        this.subs.add(this.catalog.getBrand(id).subscribe({ next: (res) => (this.brand = res.data) }));
        this.loadProducts(id);
      }),
    );
  }

  loadProducts(id: string, page = 1): void {
    this.loading = true;
    this.subs.add(
      this.productsService.getProducts({ brand: id, page, limit: PAGE_SIZE, sort: '-sold' }).subscribe({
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
