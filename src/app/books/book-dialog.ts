import { Component, ElementRef, computed, effect, input, output, viewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { CONTACT } from '../shared/contact';
import { Book } from './book';

/** Popup with a book's details, built on the native <dialog> element. */
@Component({
  selector: 'app-book-dialog',
  imports: [CurrencyPipe],
  styleUrl: './book-dialog.css',
  templateUrl: './book-dialog.html',
})
export class BookDialog {
  readonly book = input<Book | null>(null);
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly instagram = CONTACT.instagram;
  protected readonly orderMail = computed(() => {
    const book = this.book();
    if (!book) return '';
    const subject = encodeURIComponent(`Commande : ${book.title}`);
    const body = encodeURIComponent(
      `Bonjour N'arts,\n\nJe souhaite commander le livre « ${book.title} ».\n\nNom :\nTéléphone :\nAdresse de livraison :\nQuantité : 1\n\nMerci !`,
    );
    return `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
  });

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.book()) {
        if (!dialog.open) dialog.showModal();
      } else if (dialog.open) {
        dialog.close();
      }
    });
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
