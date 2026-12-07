
import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class CartStateService {
  private readonly api = inject(ApiService);

  readonly count = signal(0);

  refresh(): void {
    this.api.getCart().subscribe({
      next: cart => {
        const total = (cart.items ?? []).reduce(
          (sum, item) => sum + item.quantity,
          0
        );

        this.count.set(total);
      },
      error: () => console.error('Could not refresh cart count.')
    });
  }

  clear(): void {
    this.count.set(0);
  }
}
