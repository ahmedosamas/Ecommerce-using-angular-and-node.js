import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';

import { ProductForm } from '../product-form/product-form';
import { ProductService } from '../../../services/product';

@Component({
  imports: [ProductForm],
  selector: 'app-add-modal',
  styleUrl: './add-modal.css',
  templateUrl: './add-modal.html',
})
export class AddModal {
  readonly activeModal = inject(NgbActiveModal);
  private readonly productService = inject(ProductService);

  async addProduct(data: FormData) {
    try {
      await this.productService.createProduct(data);
      toast.success('Product is added successfully');
      this.activeModal.close();
    } catch (error: any) {
      toast.error(error?.error?.message ?? 'Cannot add product');
    }
  }
}
