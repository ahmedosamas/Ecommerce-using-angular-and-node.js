import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormField, form, minLength, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { toast } from 'ngx-sonner';

import { AuthService } from '../../../services/auth';

interface ResetPasswordModel {
  password: string;
  confirmPassword: string;
}

@Component({
  imports: [FormField],
  selector: 'app-reset-password',
  styleUrl: './reset-password.css',
  templateUrl: './reset-password.html',
})
export class ResetPassword implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly token = input<string>();

  readonly resetPasswordModel = signal<ResetPasswordModel>({
    password: '',
    confirmPassword: '',
  });

  readonly resetPasswordForm = form(this.resetPasswordModel, (schema) => {
    required(schema.password, { message: 'Password is required' });
    minLength(schema.password, 6, { message: 'Password must be 6 characters or more' });
    required(schema.confirmPassword, { message: 'Confirm password is required' });
  });

  ngOnInit() {
    this.authService.resetToken.set(this.token());
  }

  showError(field: any) {
    return field().errors().length > 0 && (field().touched() || field().dirty());
  }

  async onSubmit(event: Event) {
    event.preventDefault();

    const formState = this.resetPasswordForm();
    formState.markAsTouched();

    if (formState.invalid()) {
      return;
    }
    if (formState.value().password !== formState.value().confirmPassword) {
      toast.error('Password and confirm password must match');
      return;
    }

    try {
      await this.authService.resetPassword({ password: formState.value().password });
      toast.success('Password reset successfully');
      this.router.navigateByUrl('/auth/login');
    } catch (error: any) {
      toast.error(error?.error?.message ?? 'Cannot reset the password');
    }
  }
}
