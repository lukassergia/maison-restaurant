import { Injectable, signal } from '@angular/core';
import { ApiService, CategoryDto, ProductDto, ProductFilters } from './api.service';
import { MenuItem } from './menu.types';

@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly api: ApiService;
  readonly items = signal<MenuItem[]>([]);
  readonly categories = signal<CategoryDto[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  constructor(api: ApiService) { this.api = api; }

  loadCategories(): void {
    this.api.getCategories().subscribe({
      next: categories => { this.categories.set(categories ?? []); this.loadItems({ MaxPrice: 100, Take: 60, Page: 1 }); },
      error: () => this.error.set('Could not load menu categories. Please try again later.')
    });
  }

  loadItems(filters: ProductFilters = {}): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getProducts({ Take: 60, Page: 1, ...filters }).subscribe({
      next: response => {
        const categories = this.categories();
        this.items.set((response?.products ?? []).map(product => this.toMenuItem(product, categories)));
        this.loading.set(false);
      },
      error: () => {
        this.items.set([]);
        this.error.set('The menu could not be loaded from the restaurant API. Please try again.');
        this.loading.set(false);
      }
    });
  }

  private toMenuItem(product: ProductDto, categories: CategoryDto[]): MenuItem {
    return {
      id: product.id,
      name: product.name ?? 'Untitled dish',
      description: product.description ?? '',
      price: Number(product.price ?? 0),
      category: categories.find(category => category.id === (product as ProductDto & { categoryId?: number }).categoryId)?.name ?? 'Menu',
      categoryId: (product as ProductDto & { categoryId?: number }).categoryId ?? null,
      image: product.image ?? '',
      vegetarian: product.vegetarian ?? product.vegeterian ?? false,
      spiciness: product.spiciness ?? 0,
      rate: product.rate ?? 0,
      canDelete: product.canDelete ?? false
    };
  }
}
