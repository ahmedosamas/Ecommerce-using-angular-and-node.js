import { Routes } from '@angular/router';

import { MainLayout } from './layouts/main-layout/main-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';

import { Home } from './pages/home/home';
import { About } from './pages/about/about';
import { Products } from './pages/products/products';
import { ProductDetails } from './pages/product-details/product-details';
import { Profile } from './pages/user/profile/profile';
import { MyOrders } from './pages/user/my-orders/my-orders';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';

import { Dashboard } from './pages/admin/dashboard/dashboard';
import { ManageProducts } from './pages/admin/manage-products/manage-products';
import { ManageUsers } from './pages/admin/manage-users/manage-users';
import { ManageOrders } from './pages/admin/manage-orders/manage-orders';

import { Login } from './pages/auth/login/login';
import { Signup } from './pages/auth/signup/signup';
import { ConfirmEmail } from './pages/auth/confirm-email/confirm-email';
import { ForgetPassword } from './pages/auth/forget-password/forget-password';
import { ResetPassword } from './pages/auth/reset-password/reset-password';

import { Error } from './pages/error/error';

import { authGuard } from './guards/auth-guard';
import { homeGuard } from './guards/home-guard';
import { roleGuard } from './guards/role-guard';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home },
      { path: 'about', component: About },
      { path: 'products', component: Products },
      { path: 'products/:id', component: ProductDetails, canActivate: [authGuard] },
      { path: 'cart', component: Cart },
      { path: 'checkout', component: Checkout, canActivate: [authGuard] },
      { path: 'orders', component: MyOrders, canActivate: [authGuard] },
      { path: 'me', component: Profile, canActivate: [authGuard] },
    ],
  },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [roleGuard],
    data: { role: 'admin' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'products', component: ManageProducts },
      { path: 'users', component: ManageUsers },
      { path: 'orders', component: ManageOrders },
    ],
  },
  {
    path: 'auth',
    component: AuthLayout,
    canActivate: [homeGuard],
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: Login },
      { path: 'signup', component: Signup },
      { path: 'confirm-email', component: ConfirmEmail },
      { path: 'forget-password', component: ForgetPassword },
      { path: 'reset-password/:token', component: ResetPassword },
    ],
  },
  { path: '**', component: Error },
];
