import { Routes } from '@angular/router';
import { BookList } from './components/book-list/book-list';
import { AddBook } from './components/add-book/add-book';

export const routes: Routes = [
    { path: '', redirectTo: 'books', pathMatch: 'full' },
    { path: 'books', component: BookList },
    { path: 'add', component: AddBook },
    { path: 'edit/:id', component: AddBook }
];
