import { Component, ElementRef, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService, MAX_QUANTITY_PER_BOOK } from '../cart/cart.service';
import { CONTACT } from '../shared/contact';
import { Book } from './book';

/** Popup with a book's details, built on the native <dialog> element. */
@Component({
  selector: 'app-book-dialog',
  imports: [CurrencyPipe, RouterLink],
  styleUrl: './book-dialog.css',
  templateUrl: './book-dialog.html',
})
export class BookDialog {
  private readonly cart = inject(CartService);

  readonly book = input<Book | null>(null);
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly instagram = CONTACT.instagram;
  protected readonly quantity = signal(1);
  /** True right after "add to cart", to show the confirmation. */
  protected readonly added = signal(false);

  protected readonly inCart = computed(() => {
    const book = this.book();
    return book ? this.cart.quantityOf(book.id) : 0;
  });

  /** How many more copies can still go into the cart. */
  protected readonly remaining = computed(() => {
    const book = this.book();
    return book ? Math.max(0, Math.min(book.stock, MAX_QUANTITY_PER_BOOK) - this.inCart()) : 0;
  });

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.book()) {
        this.quantity.set(1);
        this.added.set(false);
        if (!dialog.open) dialog.showModal();
      } else if (dialog.open) {
        dialog.close();
      }
    });
  }

  protected changeQty(delta: number): void {
    this.quantity.update((q) => Math.min(Math.max(1, q + delta), Math.max(1, this.remaining())));
  }

  protected addToCart(book: Book): void {
    if (this.cart.add(book, this.quantity()) > 0) {
      this.added.set(true);
      this.quantity.set(1);
    }
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  /** A click on the dialog element itself (not its content) is a click on the backdrop. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}
