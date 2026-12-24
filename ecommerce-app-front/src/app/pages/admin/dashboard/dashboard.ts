import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { ProductService } from '../../../services/product';
import { environment } from '../../../../environments/environment.development';
import { IApiResponse } from '../../../models/api-response';
import { IUser } from '../../../models/user';

interface CategoryState {
  _id: string;
  count: number;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
}

@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  readonly productService = inject(ProductService);
  readonly states = httpResource<IApiResponse<CategoryState[]>>(
    () => `${environment.apiLink}/products/get-states`,
  );
  readonly users = httpResource<IApiResponse<IUser[]>>(() => `${environment.apiLink}/users`);
  readonly orders = httpResource<IApiResponse<any[]>>(() => `${environment.apiLink}/orders`);

  readonly totalProducts = computed(() => this.productService.products.value()?.total ?? 0);
  readonly totalUsers = computed(() => this.users.value()?.data?.length ?? 0);
  readonly totalOrders = computed(() => this.orders.value()?.data?.length ?? 0);
  readonly totalRevenue = computed(() =>
    (this.orders.value()?.data ?? []).reduce((sum, o) => sum + (o.totalPrice || 0), 0),
  );
  readonly recentOrders = computed(() => (this.orders.value()?.data ?? []).slice(0, 5));
}
