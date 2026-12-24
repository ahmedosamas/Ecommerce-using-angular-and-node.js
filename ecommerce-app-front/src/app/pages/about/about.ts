import { Component, inject } from '@angular/core';

import { StaticProduct } from '../../services/static-product';

@Component({
  imports: [],
  selector: 'app-about',
  styleUrl: './about.css',
  templateUrl: './about.html',
})
export class About {
  readonly staticProduct = inject(StaticProduct);

  add() {
    this.staticProduct.addProduct();
    console.log('Product Added');
  }
}
