import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, Subcategory } from '../../core/models/api';
import { CatalogService } from '../../core/services/catalog.service';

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

  constructor(private catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getCategories({ limit: 40 }).subscribe({
      next: (categories) => {
        const list = categories.data ?? [];
        list.forEach((category) => {
          this.catalog.getSubcategories({ category: category._id, limit: 60 }).subscribe({
            next: (res) => {
              if (res.data?.length) this.groups.push({ category, items: res.data });
              this.loading = false;
            },
            error: () => (this.loading = false),
          });
        });
        if (!list.length) this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
