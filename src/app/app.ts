import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth.service';
import { CartService } from './cart/cart.service';
import { OrderService } from './orders/order.service';
import { CONTACT } from './shared/contact';

@Component({
  imports: [DecimalPipe, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: { '(document:keydown.escape)': 'closeMenu()' },
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  protected readonly orders = inject(OrderService);
  private readonly router = inject(Router);

  protected readonly menuOpen = signal(false);
  protected readonly year = new Date().getFullYear();
  protected readonly email = CONTACT.email;
  protected readonly instagram = CONTACT.instagram;

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected logout(): void {
    this.auth.logout();
    this.closeMenu();
    this.router.navigateByUrl('/');
  }
}
