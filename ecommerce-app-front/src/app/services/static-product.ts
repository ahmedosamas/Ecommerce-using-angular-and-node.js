import { Service } from '@angular/core';

@Service()
export class StaticProduct {
  products = [
    { id: 1, name: 'product 1' },
    { id: 2, name: 'product 2' },
  ];

  getAll() {
    return this.products;
  }

  addProduct() {
    const id = this.products.length + 1;
    this.products.push({ id, name: 'product ' + id });
  }
}
