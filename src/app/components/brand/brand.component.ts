import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Brand } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-brand',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './brand.component.html',
  styleUrl: './brand.component.css',
})
export class BrandComponent implements OnInit {
  brands: Brand[] = [];
  /** How many products each brand actually has, keyed by brand id. */
  counts: Record<string, number> = {};
  loading = true;

  constructor(private catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getBrandsWithProducts().subscribe({
      next: ({ brands, counts }) => {
        this.brands = brands;
        this.counts = counts;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  countFor(brand: Brand): number {
    return this.counts[brand._id] ?? 0;
  }
}
