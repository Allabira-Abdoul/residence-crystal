import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { Language } from '../../core/i18n/translations';
import { PermissionService } from '../../core/services/permission.service';
import { PropertyContextService } from '../../core/services/property-context.service';

interface NavItem {
  label: string;
  route: string;
  ready: boolean;
}

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent implements OnInit {
  protected readonly i18n = inject(I18nService);
  protected readonly auth = inject(AuthService);
  protected readonly permissions = inject(PermissionService);
  protected readonly propertyContext = inject(PropertyContextService);
  private readonly router = inject(Router);

  protected readonly sidebarOpen = signal(false);

  protected readonly userInitials = computed(() => {
    const user = this.auth.user();
    if (!user) return 'RC';
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  });

  protected readonly navItems = computed<NavItem[]>(() => {
    const n = this.i18n.dict().nav;
    const isFr = this.i18n.language() === 'fr';
    const items: NavItem[] = [{ label: n.dashboard, route: '/dashboard', ready: true }];

    if (this.permissions.isAdmin()) {
      items.push(
        { label: n.users, route: '/users', ready: true },
        { label: n.properties, route: '/properties', ready: true },
        {
          label: isFr ? 'Demandes d’approbation' : 'Approval Requests',
          route: '/admin-action-requests',
          ready: true,
        },
        { label: isFr ? 'Paramètres' : 'Settings', route: '/settings', ready: true },
      );
      return items;
    }

    if (this.permissions.isOwner()) {
      items.push(
        { label: n.properties, route: '/properties', ready: true },
        { label: n.users, route: '/users', ready: true },
        { label: n.accommodations, route: '/accommodations', ready: false },
        { label: n.bookings, route: '/bookings', ready: false },
        { label: n.guests, route: '/guests', ready: false },
        { label: n.payments, route: '/payments', ready: false },
        { label: n.expenses, route: '/expenses', ready: false },
        { label: n.accounting, route: '/accounting', ready: false },
        { label: n.reports, route: '/reports', ready: false },
        { label: isFr ? 'Paramètres' : 'Settings', route: '/settings', ready: true },
      );
      return items;
    }

    if (this.permissions.isClerk()) {
      items.push(
        { label: n.accommodations, route: '/accommodations', ready: false },
        { label: n.guests, route: '/guests', ready: false },
        { label: n.bookings, route: '/bookings', ready: false },
        { label: n.payments, route: '/payments', ready: false },
        { label: n.expenses, route: '/expenses', ready: false },
        { label: isFr ? 'Paramètres' : 'Settings', route: '/settings', ready: true },
      );
      return items;
    }

    if (this.permissions.isAccountant()) {
      items.push(
        { label: n.payments, route: '/payments', ready: false },
        { label: n.expenses, route: '/expenses', ready: false },
        { label: n.accounting, route: '/accounting', ready: false },
        { label: n.reports, route: '/reports', ready: false },
        { label: isFr ? 'Paramètres' : 'Settings', route: '/settings', ready: true },
      );
      return items;
    }

    return items;
  });

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.propertyContext.loadProperties();
    }
  }

  protected setLanguage(lang: Language): void {
    this.i18n.setLanguage(lang);
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  protected onPropertyChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.propertyContext.selectProperty(select.value || null);
  }

  protected signOut(): void {
    this.closeSidebar();
    this.auth.logout().subscribe(() => {
      this.propertyContext.clear();
      this.router.navigate(['/auth/login']);
    });
  }
}
