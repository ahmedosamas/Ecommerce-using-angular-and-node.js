import { Component, computed, inject, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { toast } from 'ngx-sonner';

import { environment } from '../../../../environments/environment.development';
import { IApiResponse } from '../../../models/api-response';
import { IUser } from '../../../models/user';

@Component({
  imports: [DatePipe, FormsModule],
  selector: 'app-manage-users',
  styleUrl: './manage-users.css',
  templateUrl: './manage-users.html',
})
export class ManageUsers {
  private readonly http = inject(HttpClient);
  readonly users = httpResource<IApiResponse<IUser[]>>(() => `${environment.apiLink}/users`);
  readonly search = signal('');

  readonly filteredUsers = computed(() => {
    const list = this.users.value()?.data ?? [];
    const q = this.search().trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  });

  async toggleRole(user: IUser) {
    if (!user._id) return;
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await firstValueFrom(
        this.http.patch(`${environment.apiLink}/users/${user._id}`, { role: newRole }),
      );
      toast.success(`${user.name} is now ${newRole}`);
      this.users.reload();
    } catch {
      toast.error('Failed to update role');
    }
  }

  async toggleConfirm(user: IUser) {
    if (!user._id) return;
    try {
      await firstValueFrom(
        this.http.patch(`${environment.apiLink}/users/${user._id}`, {
          isConfirmed: !user.isConfirmed,
        }),
      );
      toast.success(`Updated confirmation status for ${user.name}`);
      this.users.reload();
    } catch {
      toast.error('Failed to update status');
    }
  }

  async deleteUser(user: IUser) {
    if (!user._id) return;
    try {
      await firstValueFrom(this.http.delete(`${environment.apiLink}/users/${user._id}`));
      toast.success(`Deleted ${user.name}`);
      this.users.reload();
    } catch {
      toast.error('Failed to delete user');
    }
  }
}
