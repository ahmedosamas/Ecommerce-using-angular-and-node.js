import { Component, inject, input } from '@angular/core';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';

import { ProductService } from '../../../services/product';

@Component({
  imports: [NgbPagination],
  selector: 'app-pagination',
  styleUrl: './pagination.css',
  templateUrl: './pagination.html',
})
export class Pagination {
  readonly productService = inject(ProductService);
  readonly total = input.required<number>();
}
