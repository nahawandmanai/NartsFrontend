import { Injectable, computed, effect, signal } from '@angular/core';
import { Book } from '../books/book';

export interface CartItem {
  bookId: number;
  title: string;
  price: number;
  imageUrl: string | null;
  /** Stock when the book was last added; the server re-checks it when ordering. */
  stock: number;
  quantity: number;
}

const STORAGE_KEY = 'narts.cart';
export const MAX_QUANTITY_PER_BOOK = 20;

/** The shopping cart, kept in localStorage so it survives page reloads. */
@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(this.load());

  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, item) => sum + item.price * item.quantity, 0));
  readonly isEmpty = computed(() => this.items().length === 0);

  constructor() {
    effect(() => this.save(this.items()));
  }

  quantityOf(bookId: number): number {
    return this.items().find((item) => item.bookId === bookId)?.quantity ?? 0;
  }

  /** Adds copies of a book, never beyond its stock. Returns how many were actually added. */
  add(book: Book, quantity = 1): number {
    const current = this.quantityOf(book.id);
    const max = Math.min(book.stock, MAX_QUANTITY_PER_BOOK);
    const added = Math.max(0, Math.min(quantity, max - current));
    if (added === 0) return 0;

    this.items.update((items) => {
      const existing = items.find((item) => item.bookId === book.id);
      if (existing) {
        return items.map((item) =>
          item.bookId === book.id ? { ...item, quantity: item.quantity + added, stock: book.stock, price: book.price } : item,
        );
      }
      return [
        ...items,
        { bookId: book.id, title: book.title, price: book.price, imageUrl: book.imageUrl, stock: book.stock, quantity: added },
      ];
    });
    return added;
  }

  setQuantity(bookId: number, quantity: number): void {
    if (quantity <= 0) {
      this.remove(bookId);
      return;
    }
    this.items.update((items) =>
      items.map((item) =>
        item.bookId === bookId
          ? { ...item, quantity: Math.min(quantity, item.stock, MAX_QUANTITY_PER_BOOK) }
          : item,
      ),
    );
  }

  remove(bookId: number): void {
    this.items.update((items) => items.filter((item) => item.bookId !== bookId));
  }

  clear(): void {
    this.items.set([]);
  }

  private load(): CartItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const items = saved ? (JSON.parse(saved) as CartItem[]) : [];
      return Array.isArray(items) ? items.filter((item) => item.quantity > 0) : [];
    } catch {
      return [];
    }
  }

  private save(items: CartItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage full or blocked: the cart still works for this visit.
    }
  }
}
