
import { Component, inject, signal, effect } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartStateService } from '../services/cart-state.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly menuOpen = signal(false);
  readonly auth = inject(AuthService);
  readonly cartState = inject(CartStateService);

  private readonly router = inject(Router);

  private readonly cartSync = effect(() => {
    if (this.auth.isAuthenticated()) {
      this.cartState.refresh();
    } else {
      this.cartState.clear();
    }
  });

  toggleMenu(): void {
    this.menuOpen.update(value => !value);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  signOut(): void {
    this.auth.logout(false);
    this.closeMenu();
    void this.router.navigate(['/']);
  }
}
