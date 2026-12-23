import { Injectable, computed, inject } from '@angular/core';
import { UserRole } from '../../shared/models/api.models';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class PermissionService {
  private readonly auth = inject(AuthService);

  readonly isAdmin = computed(() => this.auth.role() === 'ADMIN');
  readonly isOwner = computed(() => this.auth.role() === 'OWNER');
  readonly isClerk = computed(() => this.auth.role() === 'CLERK');
  readonly isAccountant = computed(() => this.auth.role() === 'ACCOUNTANT');

  readonly canManageGlobalUsers = computed(() => this.isAdmin());
  readonly canManageProperties = computed(() => this.isAdmin());
  readonly canManageAdminRequests = computed(() => this.isAdmin());
  readonly canManagePropertyUsers = computed(() => this.isAdmin() || this.isOwner());
  readonly canViewAccounting = computed(() => this.isOwner() || this.isAccountant());
  readonly canModifyAccounting = computed(() => this.isOwner());
  readonly canManageOperations = computed(() => this.isOwner() || this.isClerk());

  hasRole(...roles: UserRole[]): boolean {
    const role = this.auth.role();
    return role !== null && roles.includes(role);
  }

  creatableRoles(): UserRole[] {
    if (this.isAdmin()) return ['ADMIN', 'OWNER', 'CLERK', 'ACCOUNTANT'];
    if (this.isOwner()) return ['CLERK', 'ACCOUNTANT'];
    return [];
  }
}
