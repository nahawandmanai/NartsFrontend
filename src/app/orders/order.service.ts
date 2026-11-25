import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface Pricing {
  deliveryFee: number;
  freeDeliveryThreshold: number;
  paymentMethod: string;
  maxQuantityPerBook: number;
}

export interface PlaceOrderRequest {
  items: { bookId: number; quantity: number }[];
  customerName: string;
  phone: string;
  address: string;
  note: string | null;
}

export interface OrderItem {
  bookId: number | null;
  title: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  note: string | null;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/orders`;

  /** Delivery fee and free-delivery threshold, loaded once; null until loaded or if the server is down. */
  readonly pricing = toSignal(
    this.http.get<Pricing>(`${this.url}/pricing`).pipe(catchError(() => of(null))),
    { initialValue: null },
  );

  /** Delivery cost for a given books total (free from the threshold up). */
  deliveryFeeFor(subtotal: number): number | null {
    const pricing = this.pricing();
    if (!pricing) return null;
    return subtotal >= pricing.freeDeliveryThreshold ? 0 : pricing.deliveryFee;
  }

  place(request: PlaceOrderRequest): Observable<Order> {
    return this.http.post<Order>(this.url, request);
  }

  mine(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.url}/mine`);
  }
}
