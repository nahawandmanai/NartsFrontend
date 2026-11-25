import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Order, OrderService, OrderStatus } from './order.service';

interface Step {
  status: OrderStatus;
  label: string;
}

/** The steps of a normal order, in order. CANCELLED is shown separately. */
const STEPS: Step[] = [
  { status: 'PENDING', label: 'Reçue' },
  { status: 'CONFIRMED', label: 'Confirmée' },
  { status: 'SHIPPED', label: 'Expédiée' },
  { status: 'DELIVERED', label: 'Livrée' },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'En attente de confirmation',
  CONFIRMED: 'Confirmée',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};

@Component({
  selector: 'app-my-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  styleUrl: './my-orders.css',
  templateUrl: './my-orders.html',
})
export class MyOrders implements OnInit {
  private readonly ordersApi = inject(OrderService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly steps = STEPS;

  ngOnInit(): void {
    this.ordersApi.mine().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger vos commandes. Veuillez réessayer plus tard.');
        this.loading.set(false);
      },
    });
  }

  protected label(status: OrderStatus): string {
    return STATUS_LABELS[status];
  }

  /** Index of the order's current step (0–3). */
  protected stepIndex(order: Order): number {
    return STEPS.findIndex((step) => step.status === order.status);
  }

  protected bookCount(order: Order): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}
