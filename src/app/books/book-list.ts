import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { AboutSection } from '../about/about-section';
import { RevealDirective } from '../shared/reveal.directive';
import { Book } from './book';
import { BookDialog } from './book-dialog';
import { BookService } from './book.service';

@Component({
  selector: 'app-book-list',
  imports: [CurrencyPipe, AboutSection, BookDialog, RevealDirective],
  styleUrl: './book-list.css',
  templateUrl: './book-list.html',
})
export class BookList implements OnInit {
  private readonly bookService = inject(BookService);

  protected readonly books = signal<Book[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  /** The book shown in the details popup, or null when it is closed. */
  protected readonly selected = signal<Book | null>(null);

  ngOnInit(): void {
    this.bookService.getAll().subscribe({
      next: (books) => {
        this.books.set(books);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les livres. Veuillez réessayer plus tard.');
        this.loading.set(false);
      },
    });
  }
}
