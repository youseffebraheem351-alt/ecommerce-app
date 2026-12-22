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
  loading = true;

  constructor(private catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getBrands({ limit: 60 }).subscribe({
      next: (res) => {
        this.brands = res.data ?? [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
