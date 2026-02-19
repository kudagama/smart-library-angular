import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { BookService } from '../../services/book.service';
import { Book } from '../../models/book.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-book',
 
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './add-book.html',
  styleUrls: ['./add-book.css']
})
export class AddBook implements OnInit {
  book: Book = {
    title: '',
    author: '',
    isbn: '',
    available: true
  };
  isEditMode = false;
  submitted = false;
  isLoading = false;
  errors: any = {}; // Object to store validation errors from backend

  constructor(
    private bookService: BookService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.bookService.getBook(id).subscribe({
        next: (data) => this.book = data,
        error: (e) => console.error(e)
      });
    }
  }

  saveBook(): void {
    this.isLoading = true;
    this.errors = {}; // Clear previous errors

    if (this.isEditMode) {
      this.bookService.updateBook(this.book.id!, this.book).subscribe({
        next: () => {
          this.isLoading = false;
          this.submitted = true;
          Swal.fire({
            icon: 'success',
            title: 'Book Updated!',
            text: 'The book details have been successfully updated.',
            showConfirmButton: false,
            timer: 1500
          }).then(() => {
            this.router.navigate(['/books']);
          });
        },
        error: (e) => this.handleError(e)
      });
    } else {
      this.bookService.createBook(this.book).subscribe({
        next: () => {
          this.isLoading = false;
          this.submitted = true;
          Swal.fire({
            icon: 'success',
            title: 'Book Added!',
            text: 'New book has been added to the library.',
            showConfirmButton: false,
            timer: 1500
          }).then(() => {
            this.router.navigate(['/books']);
          });
        },
        error: (e) => this.handleError(e)
      });
    }
  }

  handleError(error: any): void {
    this.isLoading = false;
    console.error(error);
    if (error.status === 400 && error.error) {
      // Assuming backend returns a map of field errors
      this.errors = error.error;
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please correct the errors in the form.'
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Something went wrong! Please try again later.'
      });
    }
  }
}

