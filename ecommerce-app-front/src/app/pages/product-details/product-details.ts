import { Component, OnInit, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';

import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { Placeholder } from '../../components/products/placeholder/placeholder';

@Component({
  imports: [CurrencyPipe, Placeholder],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  readonly productService = inject(ProductService);
  readonly cartService = inject(CartService);
  readonly router = inject(Router);
  readonly id = input<string>();

  ngOnInit() {
    this.productService.id.set(this.id());
  }
}
