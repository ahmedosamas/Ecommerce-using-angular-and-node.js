import { Component, input } from '@angular/core';
import { CurrencyPipe, SlicePipe } from '@angular/common';

import { ProductModel } from '../../../models/product';

@Component({
  imports: [CurrencyPipe, SlicePipe],
  selector: 'app-card',
  styleUrl: './card.css',
  templateUrl: './card.html',
})
export class Card {
  readonly product = input.required<ProductModel>();
}
