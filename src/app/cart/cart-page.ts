import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Order, OrderService } from '../orders/order.service';
import { CartItem, CartService, MAX_QUANTITY_PER_BOOK } from './cart.service';

@Component({
  selector: 'app-cart-page',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  styleUrl: './cart-page.css',
  templateUrl: './cart-page.html',
})
export class CartPage implements OnInit {
  protected readonly cart = inject(CartService);
  protected readonly auth = inject(AuthService);
  private readonly orders = inject(OrderService);

  protected readonly deliveryFee = computed(() => this.orders.deliveryFeeFor(this.cart.subtotal()));
  protected readonly total = computed(() => this.cart.subtotal() + (this.deliveryFee() ?? 0));
  /** How much more to spend for free delivery (0 when already free, null if unknown). */
  protected readonly missingForFree = computed(() => {
    const pricing = this.orders.pricing();
    return pricing ? Math.max(0, pricing.freeDeliveryThreshold - this.cart.subtotal()) : null;
  });
  protected readonly freeProgress = computed(() => {
    const pricing = this.orders.pricing();
    return pricing ? Math.min(100, (this.cart.subtotal() / pricing.freeDeliveryThreshold) * 100) : 0;
  });
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  /** Set once the order is placed: the page then shows the confirmation. */
  protected readonly placedOrder = signal<Order | null>(null);

  protected name = '';
  protected phone = '';
  protected address = '';
  protected note = '';

  ngOnInit(): void {
    const user = this.auth.user();
    this.name = user?.name ?? '';
    this.phone = user?.phone ?? '';
    this.address = user?.address ?? '';
  }

  protected maxFor(item: CartItem): number {
    return Math.min(item.stock, MAX_QUANTITY_PER_BOOK);
  }

  protected change(item: CartItem, delta: number): void {
    this.cart.setQuantity(item.bookId, item.quantity + delta);
  }

  protected placeOrder(): void {
    this.submitting.set(true);
    this.error.set(null);

    this.orders
      .place({
        items: this.cart.items().map((item) => ({ bookId: item.bookId, quantity: item.quantity })),
        customerName: this.name,
        phone: this.phone,
        address: this.address,
        note: this.note.trim() || null,
      })
      .subscribe({
        next: (order) => {
          this.placedOrder.set(order);
          this.cart.clear();
          this.submitting.set(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(this.messageFor(err));
          this.submitting.set(false);
        },
      });
  }

  private messageFor(err: HttpErrorResponse): string {
    const detail = typeof err.error?.detail === 'string' ? err.error.detail : null;
    switch (err.status) {
      case 0:
        return 'Impossible de joindre le serveur. Veuillez réessayer plus tard.';
      case 409:
      case 404:
        return detail ?? 'Un livre de votre panier n’est plus disponible.';
      case 400:
        return 'Veuillez vérifier vos informations : nom, téléphone valide et adresse.';
      default:
        return 'Une erreur est survenue. Veuillez réessayer.';
    }
  }
}
