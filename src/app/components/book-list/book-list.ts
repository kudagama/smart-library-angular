import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookService, Page } from '../../services/book.service';
import { Book } from '../../models/book.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css']
})
export class BookList implements OnInit {
  books: Book[] = [];
  currentPage: number = 0;
  pageSize: number = 10;
  totalPages: number = 0;
  searchQuery: string = '';
  isLoading: boolean = false;
  pages: number[] = [];

  constructor(private bookService: BookService) { }

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.isLoading = true;
    this.bookService.getBooks(this.currentPage, this.pageSize, this.searchQuery).subscribe({
      next: (pageData: Page<Book>) => {
        this.books = pageData.content;
        this.totalPages = pageData.totalPages;
        this.pages = Array.from({ length: this.totalPages }, (_, i) => i);
        this.isLoading = false;
      },
      error: (e) => {
        console.error(e);
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Something went wrong while loading books!'
        });
      }
    });
  }

  onSearch(): void {
    this.currentPage = 0;
    this.loadBooks();
  }

  changePage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadBooks();
    }
  }

  deleteBook(id: string): void {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result: any) => {
      if (result.isConfirmed) {
        this.bookService.deleteBook(id).subscribe({
          next: () => {
            Swal.fire(
              'Deleted!',
              'Book has been deleted.',
              'success'
            );
            this.loadBooks();
          },
          error: (e) => {
            console.error(e);
            Swal.fire(
              'Error!',
              'Failed to delete book.',
              'error'
            );
          }
        });
      }
    });
  }

  async onBorrow(book: Book): Promise<void> {
    const { value: borrowerName } = await Swal.fire({
      title: 'Borrow Book',
      input: 'text',
      inputLabel: 'Enter Borrower Name',
      inputPlaceholder: 'John Doe',
      showCancelButton: true,
      inputValidator: (value: string) => {
        if (!value) {
          return 'You need to write a name!';
        }
        return null;
      }
    });

    if (borrowerName) {
      this.bookService.borrowBook(book.id!, borrowerName).subscribe({
        next: () => {
          Swal.fire('Success', `Book borrowed by ${borrowerName}`, 'success');
          this.loadBooks();
        },
        error: (e) => {
          console.error(e);
          Swal.fire('Error', 'Failed to borrow book', 'error');
        }
      });
    }
  }

  onReturn(book: Book): void {
    Swal.fire({
      title: 'Return Book?',
      text: `Is this book being returned by ${book.borrowerName}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, return it!'
    }).then((result: any) => {
      if (result.isConfirmed) {
        this.bookService.returnBook(book.id!).subscribe({
          next: () => {
            Swal.fire('Success', 'Book returned successfully', 'success');
            this.loadBooks();
          },
          error: (e) => {
            console.error(e);
            Swal.fire('Error', 'Failed to return book', 'error');
          }
        });
      }
    });
  }
}
