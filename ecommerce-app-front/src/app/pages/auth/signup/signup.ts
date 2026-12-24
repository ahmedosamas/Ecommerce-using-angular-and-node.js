import { Component, inject, signal } from '@angular/core';
import { FormField, form, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';

import { AuthService } from '../../../services/auth';
import { IUser } from '../../../models/user';

type SignupModel = Pick<IUser, 'name' | 'email' | 'password'>;

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-signup',
  styleUrl: './signup.css',
  templateUrl: './signup.html',
})
export class Signup {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly signupModel = signal<SignupModel>({ name: '', email: '', password: '' });

  readonly signupForm = form(this.signupModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 3, { message: 'Name must be 3 characters or more' });
    required(schema.email, { message: 'Email is required' });
    required(schema.password, { message: 'Password is required' });
    minLength(schema.password, 6, { message: 'Password must be 6 characters or more' });
  });

  showError(field: any) {
    return field().errors().length > 0 && (field().touched() || field().dirty());
  }

  async onSubmit(event: Event) {
    event.preventDefault();

    const formState = this.signupForm();
    formState.markAsTouched();

    if (formState.invalid()) {
      return;
    }

    try {
      const response = await this.authService.signup(formState.value());
      sessionStorage.setItem('email', String(response.data?.email));
      toast.success('Sign up success, please check your email to confirm');
      this.router.navigateByUrl('/auth/confirm-email');
    } catch (error: any) {
      toast.error(error?.error?.message ?? 'Cannot sign up');
    }
  }
}
