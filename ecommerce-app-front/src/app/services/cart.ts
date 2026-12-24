import { Injectable, computed, effect, signal } from '@angular/core';
import { toast } from 'ngx-sonner';

import { IProduct } from '../models/product';

export interface CartItem {
  product: IProduct;
  quantity: number;
}

const CART_KEY = 'ecommerce_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(this.loadCart());

  readonly totalItems = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly totalPrice = computed(() =>
    this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  constructor() {
    effect(() => {
      localStorage.setItem(CART_KEY, JSON.stringify(this.items()));
    });
  }

  private loadCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  getItemQuantity(productId: string): number {
    return this.items().find((i) => i.product._id === productId)?.quantity ?? 0;
  }

  addItem(product: IProduct) {
    this.items.update((list) => {
      const existing = list.find((i) => i.product._id === product._id);
      if (existing) {
        return list.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...list, { product, quantity: 1 }];
    });
    toast.success(`${product.name} added to cart`);
  }

  updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    this.items.update((list) =>
      list.map((i) => (i.product._id === productId ? { ...i, quantity } : i)),
    );
  }

  removeItem(productId: string) {
    this.items.update((list) => list.filter((i) => i.product._id !== productId));
    toast.info('Item removed from cart');
  }

  clearCart() {
    this.items.set([]);
    toast.info('Cart cleared');
  }
}
