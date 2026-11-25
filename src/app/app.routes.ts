import { Routes } from '@angular/router';
import { Login } from './auth/login';
import { BookList } from './books/book-list';
import { CartPage } from './cart/cart-page';
import { authGuard } from './auth/auth.guard';
import { MyOrders } from './orders/my-orders';

export const routes: Routes = [
  { path: '', component: BookList },
  { path: 'login', component: Login },
  { path: 'panier', component: CartPage, title: "Mon panier | N'arts" },
  { path: 'commandes', component: MyOrders, canActivate: [authGuard], title: "Mes commandes | N'arts" },
  { path: '**', redirectTo: '' },
];
