import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';

import { ProductService } from '../../../services/product';

@Component({
  imports: [],
  selector: 'app-delete-modal',
  styleUrl: './delete-modal.css',
  templateUrl: './delete-modal.html',
})
export class DeleteModal {
  readonly activeModal = inject(NgbActiveModal);
  private readonly productService = inject(ProductService);

  async deleteProduct() {
    try {
      await this.productService.deleteProduct(this.productService.id()!);
      toast.success('Product is deleted successfully');
      this.activeModal.close();
    } catch (error: any) {
      toast.error(error?.error?.message ?? 'Cannot delete product');
    }
  }
}
