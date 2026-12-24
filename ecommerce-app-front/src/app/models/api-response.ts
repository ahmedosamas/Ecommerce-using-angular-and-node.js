import { IProduct } from './product';

export interface IApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface IProductsApiResponse extends IApiResponse<IProduct[]> {
  total: number;
  count: number;
  page?: number;
  limit?: number;
}
