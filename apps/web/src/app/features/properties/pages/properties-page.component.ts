import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../../core/i18n/i18n.service';
import { PermissionService } from '../../../core/services/permission.service';
import { PropertySummaryDTO } from '../../../shared/models/api.models';
import { PropertiesService } from '../services/properties.service';

@Component({
  selector: 'app-properties-page',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>{{ isFr() ? 'Propriétés' : 'Properties' }}</h1>
          <p>
            {{
              permissions.isAdmin()
                ? isFr()
                  ? 'Vue restreinte : identification, statut et assignations uniquement.'
                  : 'Restricted view: identification, status, and assignments only.'
                : isFr()
                  ? 'Vos propriétés autorisées.'
                  : 'Your authorized properties.'
            }}
          </p>
        </div>
        @if (permissions.isAdmin()) {
          <button type="button" class="btn-primary" (click)="showCreate.set(!showCreate())">
            {{ showCreate() ? (isFr() ? 'Fermer' : 'Close') : isFr() ? 'Nouvelle propriété' : 'New property' }}
          </button>
        }
      </header>

      @if (error(); as err) {
        <div class="banner error">{{ err }}</div>
      }

      @if (showCreate() && permissions.isAdmin()) {
        <section class="card">
          <form [formGroup]="createForm" (ngSubmit)="createProperty()" class="form-grid">
            <label>
              {{ isFr() ? 'Nom' : 'Name' }}
              <input formControlName="name" type="text" />
            </label>
            <label>
              {{ isFr() ? 'Ville' : 'City' }}
              <input formControlName="city" type="text" />
            </label>
            <label>
              {{ isFr() ? 'Devise' : 'Currency' }}
              <input formControlName="currency" type="text" />
            </label>
            <div class="form-actions">
              <button type="submit" class="btn-primary">{{ isFr() ? 'Créer' : 'Create' }}</button>
            </div>
          </form>
        </section>
      }

      <section class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{{ isFr() ? 'Nom' : 'Name' }}</th>
                <th>{{ isFr() ? 'Ville' : 'City' }}</th>
                <th>{{ isFr() ? 'Fuseau' : 'Timezone' }}</th>
                <th>{{ isFr() ? 'Statut' : 'Status' }}</th>
                @if (permissions.isAdmin()) {
                  <th>Actions</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (p of properties(); track p.id) {
                <tr>
                  <td><strong>{{ p.name }}</strong></td>
                  <td>{{ p.city ?? '—' }}</td>
                  <td>{{ p.timezone }} · {{ p.currency }}</td>
                  <td><span class="badge" [class.blocked]="p.status === 'BLOCKED'">{{ p.status }}</span></td>
                  @if (permissions.isAdmin()) {
                    <td class="actions">
                      @if (p.status === 'ACTIVE') {
                        <button type="button" class="btn-sm warn" (click)="block(p)">
                          {{ isFr() ? 'Bloquer' : 'Block' }}
                        </button>
                      } @else {
                        <button type="button" class="btn-sm" (click)="unblock(p)">
                          {{ isFr() ? 'Débloquer' : 'Unblock' }}
                        </button>
                      }
                    </td>
                  }
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="muted">{{ isFr() ? 'Aucune propriété.' : 'No properties found.' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: `
    .page { display: grid; gap: 1.25rem; }
    .page-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
    .page-header h1 { margin: 0; font-size: 1.5rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--rc-text-muted); font-size: 0.9rem; }
    .card { background: var(--rc-surface); border: 1px solid var(--rc-border); border-radius: var(--rc-radius); padding: 1.25rem; box-shadow: var(--rc-shadow-sm); }
    .banner.error { background: #fef2f2; color: #991b1b; padding: 0.75rem 1rem; border-radius: var(--rc-radius-sm); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.9rem; }
    .form-grid label { display: grid; gap: 0.35rem; font-size: 0.84rem; font-weight: 600; }
    .form-grid input { padding: 0.55rem 0.75rem; border: 1px solid var(--rc-border); border-radius: var(--rc-radius-sm); }
    .form-actions { display: flex; align-items: flex-end; }
    .btn-primary { background: var(--rc-primary); color: #fff; border: none; border-radius: var(--rc-radius-sm); padding: 0.6rem 1rem; font-weight: 600; cursor: pointer; }
    .btn-sm { background: var(--rc-surface-muted); border: 1px solid var(--rc-border); border-radius: 6px; padding: 0.3rem 0.6rem; font-size: 0.78rem; font-weight: 600; cursor: pointer; }
    .btn-sm.warn { color: #92400e; background: #fef3c7; border-color: #fcd34d; }
    .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    table { width: 100%; min-width: 520px; border-collapse: collapse; font-size: 0.88rem; }
    th, td { text-align: left; padding: 0.65rem 0.6rem; border-bottom: 1px solid var(--rc-border); }
    th { font-size: 0.78rem; text-transform: uppercase; color: var(--rc-text-muted); }
    .badge { display: inline-block; padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: #dcfce7; color: #166534; }
    .badge.blocked { background: #fee2e2; color: #991b1b; }
    .actions { display: flex; gap: 0.4rem; }
    .muted { color: var(--rc-text-muted); }
  `,
})
export class PropertiesPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly propertiesApi = inject(PropertiesService);
  protected readonly permissions = inject(PermissionService);
  protected readonly i18n = inject(I18nService);

  protected readonly isFr = computed(() => this.i18n.language() === 'fr');
  protected readonly showCreate = signal(false);
  protected readonly properties = signal<PropertySummaryDTO[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly createForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    city: ['Douala'],
    currency: ['XAF'],
  });

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.propertiesApi.listProperties({ page: 1, limit: 50 }).subscribe({
      next: (res) => this.properties.set(res.data),
      error: () => this.error.set(this.isFr() ? 'Échec du chargement.' : 'Failed to load properties.'),
    });
  }

  protected createProperty(): void {
    if (this.createForm.invalid) return;
    this.propertiesApi.createProperty(this.createForm.getRawValue()).subscribe({
      next: () => {
        this.showCreate.set(false);
        this.createForm.reset({ name: '', city: 'Douala', currency: 'XAF' });
        this.load();
      },
      error: () => this.error.set(this.isFr() ? 'Création impossible.' : 'Failed to create property.'),
    });
  }

  protected block(p: PropertySummaryDTO): void {
    this.propertiesApi.blockProperty(p.id).subscribe({ next: () => this.load() });
  }

  protected unblock(p: PropertySummaryDTO): void {
    this.propertiesApi.unblockProperty(p.id).subscribe({ next: () => this.load() });
  }
}
