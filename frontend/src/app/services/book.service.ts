import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Book {
  id?: number;
  title: string;
  author: string;
  isbn: string;
  publicationDate: string;
}

@Injectable({
  providedIn: 'root',
})
export class BookService {
  private readonly apiUrl = `${environment.backendUrl}/api/Books`;
  private readonly apiKeyHeaderName = 'X-Api-Key';
  private readonly apiKeyValue = environment.apiKey;

  constructor(private http: HttpClient) {}

  private getHttpOptions() {
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        [this.apiKeyHeaderName]: this.apiKeyValue,
      }),
    };
  }

  getBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(this.apiUrl, this.getHttpOptions());
  }

  createBook(book: Book): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book, this.getHttpOptions());
  }

  updateBook(id: number, book: Book): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, book, this.getHttpOptions());
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.getHttpOptions());
  }
}

