import { Routes } from '@angular/router';
import { Login } from './auth/login';
import { BookList } from './books/book-list';

export const routes: Routes = [
  { path: '', component: BookList },
  { path: 'login', component: Login },
  { path: '**', redirectTo: '' },
];
