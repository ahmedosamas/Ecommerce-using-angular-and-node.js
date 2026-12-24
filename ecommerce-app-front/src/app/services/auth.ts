import { Service, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment.development';
import { IApiResponse } from '../models/api-response';
import { IUser } from '../models/user';

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiLink = environment.apiLink;

  readonly resetToken = signal<string | undefined>(undefined);

  async signup(data: Pick<IUser, 'name' | 'email' | 'password'>) {
    return await firstValueFrom(
      this.http.post<IApiResponse<IUser>>(`${this.apiLink}/auth/signup`, data),
    );
  }

  async login(data: Pick<IUser, 'email' | 'password'>) {
    return await firstValueFrom(
      this.http.post<IApiResponse<string>>(`${this.apiLink}/auth/login`, data),
    );
  }

  async confirmEmail(data: Pick<IUser, 'email' | 'confirmOTP'>) {
    // the API expects { email, code }
    return await firstValueFrom(
      this.http.post<IApiResponse<IUser>>(`${this.apiLink}/auth/confirm-email`, {
        email: data.email,
        code: data.confirmOTP,
      }),
    );
  }

  async forgetPassword(data: Pick<IUser, 'email'>) {
    return await firstValueFrom(
      this.http.post<IApiResponse<null>>(`${this.apiLink}/auth/forget-password`, data),
    );
  }

  async resetPassword(data: Pick<IUser, 'password'>) {
    return await firstValueFrom(
      this.http.post<IApiResponse<IUser>>(
        `${this.apiLink}/auth/reset-password/${this.resetToken()}`,
        data,
      ),
    );
  }

  async getProfile() {
    return await firstValueFrom(
      this.http.get<IApiResponse<IUser>>(`${this.apiLink}/auth/me`),
    );
  }

  getToken() {
    return localStorage.getItem('token');
  }

  logout() {
    localStorage.removeItem('token');
  }

  isLoggedIn() {
    return !!this.getToken();
  }

  getPayloadFromToken(): any {
    try {
      const token = this.getToken();
      if (!token) return null;
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}
