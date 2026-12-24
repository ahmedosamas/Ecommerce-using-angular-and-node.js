import { Component, effect, input, output, signal } from '@angular/core';
import { FormField, form, min, minLength, required } from '@angular/forms/signals';

import { ProductModel } from '../../../models/product';

type ProductFormModel = Omit<ProductModel, 'image'>;

@Component({
  imports: [FormField],
  selector: 'app-product-form',
  styleUrl: './product-form.css',
  templateUrl: './product-form.html',
})
export class ProductForm {
  readonly product = input<ProductModel>();
  readonly productSubmitted = output<FormData>();

  readonly productModel = signal<ProductFormModel>({
    name: '',
    price: 0,
    category: '',
    description: '',
  });

  readonly productForm = form(this.productModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 3, { message: 'Name must be 3 characters or more' });
    required(schema.price, { message: 'Price is required' });
    min(schema.price, 1, { message: 'Price must be a positive value' });
    required(schema.category, { message: 'Category is required' });
    required(schema.description, { message: 'Description is required' });
    minLength(schema.description, 10, { message: 'Description must be 10 characters or more' });
  });

  readonly imageFile = signal<File | null>(null);
  readonly imageError = signal<string>('');
  readonly imagePreview = signal<string | undefined>(undefined);

  constructor() {
    effect(() => {
      const product = this.product();
      if (product) {
        this.productModel.set({
          name: product.name ?? '',
          price: product.price ?? 0,
          category: (product.category ?? '').toLowerCase(),
          description: product.description ?? '',
        });
        this.imageFile.set(null);
        this.imageError.set('');
        this.imagePreview.set(product.image?.url);
      }
    });
  }

  onImageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      this.imageError.set('File must be an image only');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.imageError.set('File must be below 5 MB');
      input.value = '';
      return;
    }

    this.imageFile.set(file);
    this.imageError.set('');
    this.imagePreview.set(URL.createObjectURL(file));
  }

  showError(field: any) {
    return field().errors().length > 0 && (field().touched() || field().dirty());
  }

  onSubmit(event: Event) {
    event.preventDefault();

    const formState = this.productForm();
    formState.markAsTouched();

    if (formState.invalid()) {
      return;
    }
    if (!this.product() && !this.imageFile()) {
      this.imageError.set('Image must be included');
      return;
    }

    const value = formState.value();
    const finalProduct = new FormData();
    finalProduct.append('name', value.name);
    finalProduct.append('price', String(value.price));
    finalProduct.append('category', value.category);
    finalProduct.append('description', value.description);

    const image = this.imageFile();
    if (image) {
      finalProduct.append('image', image);
    }

    this.productSubmitted.emit(finalProduct);
  }
}
