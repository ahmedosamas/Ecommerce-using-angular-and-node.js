import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { CartService } from '../../services/cart';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-cart',
  templateUrl: './cart.html',
})
export class Cart {
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  checkout() {
    this.router.navigateByUrl('/checkout');
  }
}
