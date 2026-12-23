import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { Language } from '../../core/i18n/translations';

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
export class MainLayoutComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly sidebarOpen = signal(false);
  protected readonly selectedProperty = signal('all');

  protected readonly properties = computed(() => [
    { id: 'all', name: this.i18n.dict().properties.all },
    { id: 'douala-center', name: this.i18n.dict().properties.douala },
    { id: 'yaounde-bastos', name: this.i18n.dict().properties.bastos },
  ]);

  protected readonly navItems = computed<NavItem[]>(() => [
    { label: this.i18n.dict().nav.dashboard, route: '/dashboard', ready: true },
    { label: this.i18n.dict().nav.properties, route: '/properties', ready: false },
    { label: this.i18n.dict().nav.accommodations, route: '/accommodations', ready: false },
    { label: this.i18n.dict().nav.bookings, route: '/bookings', ready: false },
    { label: this.i18n.dict().nav.guests, route: '/guests', ready: false },
    { label: this.i18n.dict().nav.payments, route: '/payments', ready: false },
    { label: this.i18n.dict().nav.expenses, route: '/expenses', ready: false },
    { label: this.i18n.dict().nav.accounting, route: '/accounting', ready: false },
    { label: this.i18n.dict().nav.reports, route: '/reports', ready: false },
    { label: this.i18n.dict().nav.users, route: '/users', ready: false },
  ]);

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
    this.selectedProperty.set(select.value);
  }
}
