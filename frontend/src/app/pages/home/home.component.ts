import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { BookService, Book } from '../../services/book.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  books: Book[] = [];
  currentBook: Book = this.resetBook();
  isEditing = false;
  showModal = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private bookService: BookService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.bookService.getBooks().subscribe({
      next: (data: Book[]) => {
        this.books = data.map((b) => ({
          ...b,
          publicationDate: b.publicationDate
            ? b.publicationDate.split('T')[0]
            : new Date().toISOString().split('T')[0],
        }));
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: unknown) => {
        console.error('Error loading books', err);
        this.errorMessage =
          'Failed to load books. Please make sure the backend is running and /api/Books is reachable.';
        this.isLoading = false;
        this.books = [];
        this.cdr.detectChanges();
      },
    });
  }

  saveBook(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const payload: Book = {
      ...this.currentBook,
      title: this.currentBook.title.trim(),
      author: this.currentBook.author.trim(),
      isbn: this.currentBook.isbn.trim(),
      publicationDate: this.currentBook.publicationDate,
    };

    const observer = {
      next: () => {
        this.loadBooks();
        this.closeModal();
        this.isLoading = false;
      },
      error: (err: unknown) => {
        console.error('Error saving book', err);
        this.errorMessage = 'Failed to save book. Please try again.';
        this.isLoading = false;
      },
    };

    if (this.isEditing && payload.id) {
      this.bookService.updateBook(payload.id, payload).subscribe(observer);
    } else {
      this.bookService.createBook(payload).subscribe(observer);
    }
  }

  openModal(): void {
    this.currentBook = this.resetBook();
    this.isEditing = false;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.cancelEdit();
  }

  editBook(book: Book): void {
    this.currentBook = {
      ...book,
      publicationDate: book.publicationDate?.split('T')[0] ?? '',
    };
    this.isEditing = true;
    this.showModal = true;
  }

  deleteBook(id: number): void {
    if (!confirm('Are you sure you want to delete this book?')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.bookService.deleteBook(id).subscribe({
      next: () => {
        this.loadBooks();
        this.isLoading = false;
      },
      error: (err: unknown) => {
        console.error('Error deleting book', err);
        this.errorMessage = 'Failed to delete book. Please try again.';
        this.isLoading = false;
      },
    });
  }

  cancelEdit(): void {
    this.currentBook = this.resetBook();
    this.isEditing = false;
  }

  private resetBook(): Book {
    return {
      title: '',
      author: '',
      isbn: '',
      publicationDate: new Date().toISOString().split('T')[0],
    };
  }
}