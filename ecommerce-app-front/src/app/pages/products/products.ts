import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { Card } from '../../components/products/card/card';
import { Placeholder } from '../../components/products/placeholder/placeholder';
import { Filter } from '../../components/products/filter/filter';
import { Sort } from '../../components/products/sort/sort';
import { Search } from '../../components/products/search/search';
import { Pagination } from '../../components/products/pagination/pagination';

@Component({
  imports: [Card, Placeholder, Filter, Sort, Search, Pagination],
  selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products {
  readonly productService = inject(ProductService);
  readonly cartService = inject(CartService);
  readonly router = inject(Router);
  readonly placeholders = [1, 2, 3, 4];
}
