import { Service, effect, inject, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment.development';
import { IApiResponse, IProductsApiResponse } from '../models/api-response';
import { IProduct } from '../models/product';

@Service()
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiLink = environment.apiLink;

  readonly id = signal<string | undefined>(undefined);
  readonly category = signal<string>('');
  readonly search = signal<string>('');
  readonly sort = signal<string>('');
  readonly limit = signal<number>(10);
  readonly page = signal<number>(1);

  private readonly searchDebounced = signal<string>('');
  readonly debouncedSearch = this.searchDebounced.asReadonly();

  constructor() {
    effect((onCleanup) => {
      const value = this.search();
      const timer = setTimeout(() => this.searchDebounced.set(value), 500);
      onCleanup(() => clearTimeout(timer));
    });
  }

  readonly products = httpResource<IProductsApiResponse>(() => ({
    url: `${this.apiLink}/products`,
    params: {
      ...(this.category() ? { category: this.category() } : {}),
      ...(this.debouncedSearch() ? { search: this.debouncedSearch() } : {}),
      ...(this.sort() ? { sort: this.sort() } : {}),
      limit: this.limit(),
      page: this.page(),
    },
  }));

  readonly product = httpResource<IApiResponse<IProduct>>(() =>
    this.id() ? { url: `${this.apiLink}/products/${this.id()}` } : undefined,
  );

  async createProduct(data: FormData) {
    const result = await firstValueFrom(
      this.http.post<IApiResponse<IProduct>>(`${this.apiLink}/products`, data),
    );
    this.products.reload();
    return result;
  }

  async updateProduct(id: string, data: FormData) {
    const result = await firstValueFrom(
      this.http.patch<IApiResponse<IProduct>>(`${this.apiLink}/products/${id}`, data),
    );
    this.products.reload();
    this.product.reload();
    return result;
  }

  async softDeleteProduct(id: string) {
    const result = await firstValueFrom(
      this.http.patch<IApiResponse<IProduct>>(`${this.apiLink}/products/${id}/soft-delete`, {}),
    );
    this.products.reload();
    return result;
  }

  async deleteProduct(id: string) {
    const result = await firstValueFrom(
      this.http.patch<IApiResponse<IProduct>>(`${this.apiLink}/products/${id}/soft-delete`, {}),
    );
    this.products.reload();
    return result;
  }
}
