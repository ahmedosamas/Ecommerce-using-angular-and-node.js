import { Component, inject, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { toast } from 'ngx-sonner';

import { AuthService } from '../../../services/auth';
import { IApiResponse } from '../../../models/api-response';
import { IUser } from '../../../models/user';
import { environment } from '../../../../environments/environment.development';

@Component({
  imports: [RouterLink, FormsModule],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile {
  readonly authService = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly apiLink = environment.apiLink;

  readonly userResource = httpResource<IApiResponse<IUser>>(() => `${this.apiLink}/auth/me`);

  readonly isEditing = signal(false);
  readonly editName = signal('');
  readonly imageFile = signal<File | null>(null);
  readonly imagePreview = signal<string | undefined>(undefined);
  readonly isSaving = signal(false);

  get user() {
    return this.userResource.value()?.data;
  }

  startEdit() {
    if (!this.user) return;
    this.editName.set(this.user.name);
    this.imageFile.set(null);
    this.imagePreview.set(this.user.image);
    this.isEditing.set(true);
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    this.imageFile.set(file);
    this.imagePreview.set(URL.createObjectURL(file));
  }

  async saveProfile() {
    const name = this.editName().trim();
    if (name.length < 3) {
      toast.error('Name must be at least 3 characters');
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    const file = this.imageFile();
    if (file) {
      formData.append('image', file);
    }

    this.isSaving.set(true);
    try {
      await firstValueFrom(this.http.patch<IApiResponse<IUser>>(`${this.apiLink}/auth/me`, formData));
      toast.success('Profile updated successfully');
      this.isEditing.set(false);
      this.userResource.reload();
    } catch (err: any) {
      toast.error(err?.error?.message ?? 'Failed to update profile');
    } finally {
      this.isSaving.set(false);
    }
  }
}
