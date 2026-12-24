import { Component } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { environment } from '../../../../environments/environment.development';
import { IApiResponse } from '../../../models/api-response';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-my-orders',
  templateUrl: './my-orders.html',
})
export class MyOrders {
  readonly orders = httpResource<IApiResponse<any[]>>(() => `${environment.apiLink}/orders/my-orders`);
}
