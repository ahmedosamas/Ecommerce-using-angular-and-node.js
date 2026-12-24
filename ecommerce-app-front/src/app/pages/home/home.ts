import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { Card } from '../../components/products/card/card';

@Component({
  imports: [Card],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  readonly productService = inject(ProductService);
  readonly cartService = inject(CartService);
  readonly router = inject(Router);
}
