import { Component, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../services/auth';
import { CartService } from '../../../services/cart';
import { IApiResponse } from '../../../models/api-response';
import { IUser } from '../../../models/user';
import { environment } from '../../../../environments/environment.development';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  readonly authService = inject(AuthService);
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);
  readonly isMenuOpen = signal(false);

  readonly me = httpResource<IApiResponse<IUser>>(() =>
    this.authService.isLoggedIn() ? `${environment.apiLink}/auth/me` : undefined,
  );

  isAdmin(): boolean {
    const liveRole = this.me.value()?.data?.role;
    return (liveRole ?? this.authService.getPayloadFromToken()?.role) === 'admin';
  }

  login() {
    this.router.navigateByUrl('/auth/login');
  }

  logout() {
    this.authService.logout();
    this.router.navigateByUrl('/auth/login');
  }
}
