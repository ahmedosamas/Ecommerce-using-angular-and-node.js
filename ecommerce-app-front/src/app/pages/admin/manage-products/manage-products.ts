import { Component, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { ProductService } from '../../../services/product';
import { AdminCard } from '../../../components/products/admin-card/admin-card';
import { Pagination } from '../../../components/products/pagination/pagination';
import { AddModal } from '../../../components/products/add-modal/add-modal';

@Component({
  imports: [AdminCard, Pagination],
  selector: 'app-manage-products',
  styleUrl: './manage-products.css',
  templateUrl: './manage-products.html',
})
export class ManageProducts {
  readonly productService = inject(ProductService);
  private readonly modalService = inject(NgbModal);

  openAdd() {
    this.modalService.open(AddModal);
  }
}
