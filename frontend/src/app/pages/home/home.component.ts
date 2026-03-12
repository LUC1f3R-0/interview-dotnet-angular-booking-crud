import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { BookService, Book } from '../../services/book.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  books: Book[] = [];
  currentBook: Book = this.resetBook();
  isEditing = false;
  showModal = false;

  constructor(private bookService: BookService) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.bookService.getBooks().subscribe({
      next: (data) => this.books = data,
      error: (err) => console.error('Error loading books', err)
    });
  }

  saveBook(): void {
    if (this.isEditing && this.currentBook.id) {
      this.bookService.updateBook(this.currentBook.id, this.currentBook).subscribe({
        next: () => {
          this.loadBooks();
          this.closeModal();
        },
        error: (err) => console.error('Error updating book', err)
      });
    } else {
      this.bookService.createBook(this.currentBook).subscribe({
        next: () => {
          this.loadBooks();
          this.closeModal();
        },
        error: (err) => console.error('Error adding book', err)
      });
    }
  }

  openModal(): void {
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.cancelEdit();
  }

  editBook(book: Book): void {
    this.currentBook = { ...book, publicationDate: book.publicationDate.split('T')[0] };
    this.isEditing = true;
    this.openModal();
  }

  deleteBook(id: number): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.bookService.deleteBook(id).subscribe({
        next: () => this.loadBooks(),
        error: (err) => console.error('Error deleting book', err)
      });
    }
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
      publicationDate: new Date().toISOString().split('T')[0]
    };
  }
}
