import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';

import { ProductForm } from '../product-form/product-form';
import { ProductService } from '../../../services/product';

@Component({
  imports: [ProductForm],
  selector: 'app-edit-modal',
  styleUrl: './edit-modal.css',
  templateUrl: './edit-modal.html',
})
export class EditModal {
  readonly activeModal = inject(NgbActiveModal);
  readonly productService = inject(ProductService);

  async updateProduct(data: FormData) {
    try {
      await this.productService.updateProduct(this.productService.id()!, data);
      toast.success('Product is updated successfully');
      this.activeModal.close();
    } catch (error: any) {
      toast.error(error?.error?.message ?? 'Cannot update product');
    }
  }
}
