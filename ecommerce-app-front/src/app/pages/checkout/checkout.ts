import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { toast } from 'ngx-sonner';

import { CartService } from '../../services/cart';
import { environment } from '../../../environments/environment.development';

@Component({
  imports: [CurrencyPipe, FormsModule, RouterLink],
  selector: 'app-checkout',
  templateUrl: './checkout.html',
})
export class Checkout {
  readonly cartService = inject(CartService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly fullName = signal('');
  readonly phone = signal('');
  readonly address = signal('');
  readonly city = signal('');
  readonly paymentMethod = signal<'cash' | 'card'>('cash');
  readonly cardNumber = signal('');
  readonly cardExpiry = signal('');
  readonly cardCvv = signal('');
  readonly isSubmitting = signal(false);

  async placeOrder() {
    if (!this.fullName().trim() || !this.phone().trim() || !this.address().trim() || !this.city().trim()) {
      toast.error('Please fill in all shipping details');
      return;
    }

    if (this.paymentMethod() === 'card') {
      if (!this.cardNumber().trim() || !this.cardExpiry().trim() || !this.cardCvv().trim()) {
        toast.error('Please fill in your card details');
        return;
      }
    }

    this.isSubmitting.set(true);
    try {
      await firstValueFrom(
        this.http.post(`${environment.apiLink}/orders`, {
          items: this.cartService.items().map((i) => ({
            product: i.product._id,
            name: i.product.name,
            price: i.product.price,
            quantity: i.quantity,
          })),
          totalPrice: this.cartService.totalPrice(),
          shippingAddress: {
            fullName: this.fullName().trim(),
            phone: this.phone().trim(),
            address: this.address().trim(),
            city: this.city().trim(),
          },
          paymentMethod: this.paymentMethod(),
        }),
      );
      toast.success('Order placed successfully!');
      this.cartService.clearCart();
      this.router.navigateByUrl('/orders');
    } catch (err: any) {
      toast.error(err?.error?.message ?? 'Failed to place order');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
