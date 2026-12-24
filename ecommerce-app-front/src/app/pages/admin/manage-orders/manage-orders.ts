import { Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { toast } from 'ngx-sonner';

import { environment } from '../../../../environments/environment.development';
import { IApiResponse } from '../../../models/api-response';

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-manage-orders',
  templateUrl: './manage-orders.html',
})
export class ManageOrders {
  private readonly http = inject(HttpClient);
  readonly orders = httpResource<IApiResponse<any[]>>(() => `${environment.apiLink}/orders`);

  async updateStatus(orderId: string, status: string) {
    try {
      await firstValueFrom(this.http.patch(`${environment.apiLink}/orders/${orderId}`, { status }));
      toast.success(`Order updated to ${status}`);
      this.orders.reload();
    } catch {
      toast.error('Failed to update order');
    }
  }
}
