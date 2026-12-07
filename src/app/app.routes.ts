import { Routes } from '@angular/router';
import { Hero } from './hero/hero';
import { About } from './about/about';
import { Features } from './features/features';
import { Gallery } from './gallery/gallery';
import { Contact } from './contact/contact';
import { Menu } from './menu/menu';
import { Auth } from './auth/auth';
import { AccountLayout } from './auth/account-layout';
import { Profile } from './auth/profile';
import { authGuard } from './guards/auth.guard';
import { Cart } from './cart/cart';

export const routes: Routes = [
  { path: '', component: Hero, title: 'Maison | Fine Dining in Tbilisi', data: { description: 'Discover Maison fine dining, seasonal dishes and a welcoming atmosphere in Tbilisi.' } },
  { path: 'about', component: About, title: 'Our Story | Maison', data: { description: 'Learn about the Maison restaurant story and our approach to fine dining.' } },
  { path: 'features', component: Features, title: 'The Experience | Maison', data: { description: 'Discover the chefs, ingredients and hospitality behind Maison.' } },
  { path: 'gallery', component: Gallery, title: 'Gallery | Maison', data: { description: 'Explore the Maison restaurant food and dining gallery.' } },
  { path: 'menu', component: Menu, title: 'Menu | Maison', data: { description: 'Browse Maison starters, main courses and desserts.' } },
  { path: 'cart', component: Cart, canActivate: [authGuard], title: 'Your Cart | Maison' },
  { path: 'contact', component: Contact, title: 'Contact & Reservations | Maison', data: { description: 'Contact Maison restaurant in Tbilisi.' } },
  { path: 'account', component: AccountLayout, children: [
    { path: '', pathMatch: 'full', redirectTo: 'login' },
    { path: 'login', component: Auth, title: 'Sign In | Maison' },
    { path: 'profile', component: Profile, canActivate: [authGuard], title: 'My Account | Maison' },
  ] },
  { path: 'login', redirectTo: 'account/login' },
  { path: '**', redirectTo: '' },
];
