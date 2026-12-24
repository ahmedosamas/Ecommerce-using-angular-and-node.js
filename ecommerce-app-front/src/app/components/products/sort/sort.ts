import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ProductService } from '../../../services/product';

@Component({
  imports: [FormsModule],
  selector: 'app-sort',
  styleUrl: './sort.css',
  templateUrl: './sort.html',
})
export class Sort {
  readonly productService = inject(ProductService);

  onSortChange(value: string) {
    this.productService.sort.set(value);
    this.productService.page.set(1);
  }
}
