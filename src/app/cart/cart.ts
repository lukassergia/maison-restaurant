import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService, CartDto } from '../services/api.service';
import { GelPricePipe } from '../pipes/price.pipe';
import { RouterLink } from '@angular/router';
import { CartStateService } from '../services/cart-state.service';

@Component({
  selector: 'app-cart', standalone: true, imports: [GelPricePipe, RouterLink],
  template: `
    <section class="cart-page">
      <header><p class="eyebrow">MAISON</p><h1>Your <span>Cart</span></h1><p>Review your selected dishes before checkout.</p></header>
      @if (loading()) { <p class="state">Loading your cart...</p> }
      @if (error()) { <p class="state error" role="alert">{{ error() }}</p> }
      @if (cart(); as current) {
        @if ((current.items ?? []).length) {
          <div class="cart-list">
            @for (item of current.items ?? []; track item.id) {
              <article class="cart-item">
                <div><h2>{{ item.product.name }}</h2><p>{{ item.product.price | gelPrice }} each</p></div>
                <div class="quantity"><button type="button" (click)="change(item.id, item.quantity - 1)" [disabled]="item.quantity <= 1">−</button><span>{{ item.quantity }}</span><button type="button" (click)="change(item.id, item.quantity + 1)">+</button></div>
                <strong>{{ item.product.price * item.quantity | gelPrice }}</strong>
                <button class="remove" type="button" (click)="remove(item.id)">Remove</button>
              </article>
            }
          </div>
          <div class="cart-total"><span>Total</span><strong>{{ current.totalPrice | gelPrice }}</strong><button type="button" (click)="checkout()">Checkout</button></div>
        } @else {
  <p class="state">
    {{ checkoutComplete() ? 'Your checkout was completed!' : 'Your cart is empty.' }}
    <a routerLink="/menu">Explore the menu</a>.
  </p>
   }
  }
      @if (message() && !checkoutComplete()) {
        <p class="state" role="status">{{ message() }}</p>
      }
    </section>
  `,
    styleUrl: './cart.css'
})
export class Cart implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cartState = inject(CartStateService);

  readonly cart = signal<CartDto | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly message = signal('');
  readonly busyItem = signal<number | null>(null);
  readonly checkoutComplete = signal(false);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.api.getCart().subscribe({
      next: cart => {
        this.cart.set(cart);
        this.cartState.refresh();
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your cart. Please sign in.');
        this.loading.set(false);
      }
    });
  }

  change(itemId: number, quantity: number): void {
    if (quantity < 1) return;

    this.busyItem.set(itemId);
    this.error.set('');

    this.api.updateCartQuantity(itemId, quantity).subscribe({
      next: result => {
        if (result?.isSuccess) {
          const current = this.cart();

          if (current) {
            const items = (current.items ?? []).map(item =>
              item.id === itemId ? { ...item, quantity } : item
            );

            this.updateLocalCart(items);
          }

          this.cartState.refresh();
        } else {
          this.error.set(result?.error?.message ?? 'Could not update quantity.');
        }

        this.busyItem.set(null);
      },
      error: () => {
        this.error.set('Could not update item quantity.');
        this.busyItem.set(null);
      }
    });
  }

  remove(itemId: number): void {
    this.busyItem.set(itemId);
    this.error.set('');

    this.api.removeFromCart(itemId).subscribe({
      next: result => {
        if (result?.isSuccess) {
          const items = (this.cart()?.items ?? [])
            .filter(item => item.id !== itemId);

          this.updateLocalCart(items);
          this.message.set('Item removed from your cart.');
          this.cartState.refresh();
        } else {
          this.error.set(result?.error?.message ?? 'Could not remove item.');
        }

        this.busyItem.set(null);
      },
      error: () => {
        this.error.set('Could not remove this item.');
        this.busyItem.set(null);
      }
    });
  }

  checkout(): void {
    const current = this.cart();

    if (!current?.items?.length) {
      this.error.set('Your cart is empty.');
      return;
    }

    this.error.set('');
    this.message.set('');

    this.api.checkout().subscribe({
      next: () => {
        this.cart.set({
          totalItems: 0,
          totalPrice: 0,
          items: []
        });

        this.checkoutComplete.set(true);
        this.message.set('Checkout completed successfully.');
        this.cartState.refresh();
      },
      error: () => {
        this.error.set('Checkout could not be completed. Please try again.');
      }
    });
  }

  private updateLocalCart(items: CartDto['items']): void {
    const safeItems = items ?? [];

    this.cart.set({
      totalItems: safeItems.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: safeItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
      items: safeItems
    });
  }
}
