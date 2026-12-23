import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../../shared/models/api.models';
import { PermissionService } from '../services/permission.service';

export function roleGuard(...allowedRoles: UserRole[]): CanActivateFn {
  return () => {
    const permissions = inject(PermissionService);
    const router = inject(Router);
    if (permissions.hasRole(...allowedRoles)) {
      return true;
    }
    return router.createUrlTree(['/dashboard']);
  };
}
