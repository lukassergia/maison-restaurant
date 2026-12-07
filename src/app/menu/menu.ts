import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../services/menu.service';
import { GelPricePipe } from '../pipes/price.pipe';
import { CategoryFilter } from '../shared/category-filter';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { CartStateService } from '../services/cart-state.service';

@Component({
  selector: 'app-menu', standalone: true,
  imports: [FormsModule, GelPricePipe, CategoryFilter],
  templateUrl: './menu.html', styleUrl: './menu.css'
})
export class Menu implements OnInit {
  readonly menuService = inject(MenuService);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartState = inject(CartStateService);
  readonly search = signal('');
  readonly category = signal('All');
  readonly maxPrice = signal(100);
  readonly vegetarianOnly = signal(false);
  readonly spiciness = signal<number | null>(null);
  readonly notice = signal('');

  get searchInput(): string { return this.search(); }
  set searchInput(value: string) { this.search.set(value); this.loadFiltered(); }
  get maxPriceInput(): number { return this.maxPrice(); }
  set maxPriceInput(value: number) { this.maxPrice.set(Number(value)); this.loadFiltered(); }

  readonly categoryNames = computed(() => ['All', ...this.menuService.categories().map(item => item.name ?? 'Category')]);
  readonly filteredItems = computed(() => this.menuService.items());

  ngOnInit(): void {
    this.menuService.loadCategories();
  }

  chooseCategory(value: string): void { this.category.set(value); this.loadFiltered(); }
  setVegetarian(value: boolean): void { this.vegetarianOnly.set(value); this.loadFiltered(); }
  setSpiciness(value: string): void { this.spiciness.set(value === '' ? null : Number(value)); this.loadFiltered(); }

  loadFiltered(): void {
    const selected = this.menuService.categories().find(item => item.name === this.category());
    this.menuService.loadItems({
      Query: this.search().trim() || undefined,
      CategoryId: selected?.id,
      MaxPrice: this.maxPrice() < 100 ? this.maxPrice() : undefined,
      Vegetarian: this.vegetarianOnly() ? true : undefined,
      Spiciness: this.spiciness() ?? undefined,
      Take: 60,
      Page: 1
    });
  }

  addToCart(productId: number): void {
  if (!this.auth.isAuthenticated()) {
    void this.router.navigate(['/account/login']);
    return;
  }

  this.api.addToCart(productId, 1).subscribe({
    next: result => {
      if (result?.isSuccess) {
        this.notice.set('Added to your cart.');

        // Refresh navbar cart quantity immediately
        this.cartState.refresh();
      } else {
        this.notice.set(
          result?.error?.message ?? 'Could not add this dish.'
        );
      }
    },
    error: () => {
      this.notice.set('Could not add this dish.');
    }
  });
}}
