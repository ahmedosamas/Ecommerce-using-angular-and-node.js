import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ProductService } from '../../../services/product';

@Component({
  imports: [FormsModule],
  selector: 'app-search',
  styleUrl: './search.css',
  templateUrl: './search.html',
})
export class Search {
  readonly productService = inject(ProductService);

  onSearchChange(value: string) {
    this.productService.search.set(value);
    this.productService.page.set(1);
  }
}
