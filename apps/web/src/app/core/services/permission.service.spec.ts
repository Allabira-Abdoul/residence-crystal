import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { UserRole } from '../../shared/models/api.models';
import { PermissionService } from './permission.service';

describe('PermissionService', () => {
  function setup(role: UserRole | null) {
    const roleSignal = signal<UserRole | null>(role);
    TestBed.configureTestingModule({
      providers: [
        PermissionService,
        { provide: AuthService, useValue: { role: roleSignal.asReadonly() } },
      ],
    });
    return TestBed.inject(PermissionService);
  }

  it('grants ADMIN global user/property management and no operational/accounting access', () => {
    const p = setup('ADMIN');
    expect(p.canManageGlobalUsers()).toBe(true);
    expect(p.canManageProperties()).toBe(true);
    expect(p.canManageAdminRequests()).toBe(true);
    expect(p.canManageOperations()).toBe(false);
    expect(p.canViewAccounting()).toBe(false);
    expect(p.creatableRoles()).toEqual(['ADMIN', 'OWNER', 'CLERK', 'ACCOUNTANT']);
  });

  it('restricts OWNER to CLERK/ACCOUNTANT creation and property-scoped access', () => {
    const p = setup('OWNER');
    expect(p.canManageGlobalUsers()).toBe(false);
    expect(p.canManagePropertyUsers()).toBe(true);
    expect(p.canManageOperations()).toBe(true);
    expect(p.canModifyAccounting()).toBe(true);
    expect(p.creatableRoles()).toEqual(['CLERK', 'ACCOUNTANT']);
  });

  it('restricts CLERK from user management and accounting', () => {
    const p = setup('CLERK');
    expect(p.canManagePropertyUsers()).toBe(false);
    expect(p.canManageOperations()).toBe(true);
    expect(p.canViewAccounting()).toBe(false);
    expect(p.creatableRoles()).toEqual([]);
  });

  it('restricts ACCOUNTANT to read-only accounting', () => {
    const p = setup('ACCOUNTANT');
    expect(p.canViewAccounting()).toBe(true);
    expect(p.canModifyAccounting()).toBe(false);
    expect(p.canManageOperations()).toBe(false);
    expect(p.canManagePropertyUsers()).toBe(false);
    expect(p.creatableRoles()).toEqual([]);
  });
});
