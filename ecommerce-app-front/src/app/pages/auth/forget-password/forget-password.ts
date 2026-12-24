import { Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';

import { AuthService } from '../../../services/auth';
import { IUser } from '../../../models/user';

type ForgetPasswordModel = Pick<IUser, 'email'>;

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-forget-password',
  styleUrl: './forget-password.css',
  templateUrl: './forget-password.html',
})
export class ForgetPassword {
  private readonly authService = inject(AuthService);

  readonly forgetPasswordModel = signal<ForgetPasswordModel>({ email: '' });

  readonly forgetPasswordForm = form(this.forgetPasswordModel, (schema) => {
    required(schema.email, { message: 'Email is required' });
  });

  showError(field: any) {
    return field().errors().length > 0 && (field().touched() || field().dirty());
  }

  async onSubmit(event: Event) {
    event.preventDefault();

    const formState = this.forgetPasswordForm();
    formState.markAsTouched();

    if (formState.invalid()) {
      return;
    }

    try {
      const response = await this.authService.forgetPassword(formState.value());
      toast.success(response.message ?? 'Link sent to your email');
    } catch (error: any) {
      toast.error(error?.error?.message ?? 'Cannot send the link');
    }
  }
}
