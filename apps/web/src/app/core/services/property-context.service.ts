import { Injectable, computed, inject, signal } from '@angular/core';
import { PropertiesService } from '../../features/properties/services/properties.service';
import { PropertySummaryDTO } from '../../shared/models/api.models';

const STORAGE_KEY = 'rc_selected_property_id';

@Injectable({
  providedIn: 'root',
})
export class PropertyContextService {
  private readonly propertiesApi = inject(PropertiesService);

  private readonly propertiesSignal = signal<PropertySummaryDTO[]>([]);
  private readonly selectedIdSignal = signal<string | null>(this.readStoredId());
  private readonly loadingSignal = signal(false);

  readonly properties = this.propertiesSignal.asReadonly();
  readonly selectedPropertyId = this.selectedIdSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly selectedProperty = computed(() => {
    const id = this.selectedIdSignal();
    return this.propertiesSignal().find((p) => p.id === id) ?? null;
  });

  loadProperties(): void {
    this.loadingSignal.set(true);
    this.propertiesApi.listProperties({ page: 1, limit: 100 }).subscribe({
      next: (res) => {
        this.propertiesSignal.set(res.data);
        const current = this.selectedIdSignal();
        const stillValid = current && res.data.some((p) => p.id === current);
        if (!stillValid) {
          const fallback = res.data[0]?.id ?? null;
          this.selectProperty(fallback);
        }
        this.loadingSignal.set(false);
      },
      error: () => {
        this.propertiesSignal.set([]);
        this.loadingSignal.set(false);
      },
    });
  }

  selectProperty(propertyId: string | null): void {
    this.selectedIdSignal.set(propertyId);
    try {
      if (propertyId) {
        localStorage.setItem(STORAGE_KEY, propertyId);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  clear(): void {
    this.propertiesSignal.set([]);
    this.selectProperty(null);
  }

  private readStoredId(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }
}
