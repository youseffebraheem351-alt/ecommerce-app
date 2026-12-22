import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  loading = true;

  constructor(private catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getCategories({ limit: 40 }).subscribe({
      next: (res) => {
        this.categories = res.data ?? [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
