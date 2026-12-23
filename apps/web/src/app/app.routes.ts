import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./core/auth/pages/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'accept-invitation',
        loadComponent: () =>
          import('./core/auth/pages/accept-invitation/accept-invitation.component').then(
            (m) => m.AcceptInvitationComponent,
          ),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'login',
      },
    ],
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'users',
        canActivate: [roleGuard('ADMIN', 'OWNER')],
        loadComponent: () =>
          import('./features/users/pages/users-page.component').then((m) => m.UsersPageComponent),
      },
      {
        path: 'properties',
        canActivate: [roleGuard('ADMIN', 'OWNER')],
        loadComponent: () =>
          import('./features/properties/pages/properties-page.component').then(
            (m) => m.PropertiesPageComponent,
          ),
      },
      {
        path: 'admin-action-requests',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () =>
          import('./features/admin-action-requests/pages/admin-requests-page.component').then(
            (m) => m.AdminRequestsPageComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/account-settings-page.component').then(
            (m) => m.AccountSettingsPageComponent,
          ),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
