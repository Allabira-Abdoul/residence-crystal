import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { I18nService } from '../../../core/i18n/i18n.service';
import { AdminActionRequestDTO } from '../../../shared/models/api.models';
import { AdminActionRequestsService } from '../services/admin-action-requests.service';

@Component({
  selector: 'app-admin-requests-page',
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>{{ isFr() ? 'Demandes d’approbation administrateur' : 'Administrator Approval Requests' }}</h1>
          <p>
            {{
              isFr()
                ? 'Seul l’administrateur ciblé peut approuver ou rejeter une demande en attente.'
                : 'Only the targeted administrator can approve or reject a pending request.'
            }}
          </p>
        </div>
      </header>

      @if (error(); as err) {
        <div class="banner error">{{ err }}</div>
      }

      <section class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Action</th>
                <th>{{ isFr() ? 'Cible' : 'Target ID' }}</th>
                <th>{{ isFr() ? 'Demandeur' : 'Requester ID' }}</th>
                <th>{{ isFr() ? 'Statut' : 'Status' }}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (req of requests(); track req.id) {
                <tr>
                  <td><strong>{{ req.action }}</strong></td>
                  <td>{{ req.targetUserId }}</td>
                  <td>{{ req.requestedByUserId }}</td>
                  <td><span class="badge" [class.pending]="req.status === 'PENDING'" [class.rejected]="req.status === 'REJECTED'">{{ req.status }}</span></td>
                  <td class="actions">
                    @if (req.status === 'PENDING' && req.targetUserId === auth.user()?.id) {
                      <button type="button" class="btn-sm ok" (click)="approve(req)">
                        {{ isFr() ? 'Approuver' : 'Approve' }}
                      </button>
                      <button type="button" class="btn-sm danger" (click)="reject(req)">
                        {{ isFr() ? 'Rejeter' : 'Reject' }}
                      </button>
                    } @else {
                      <span class="muted">—</span>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="muted">{{ isFr() ? 'Aucune demande.' : 'No requests found.' }}</td>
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
    .page-header h1 { margin: 0; font-size: 1.5rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--rc-text-muted); font-size: 0.9rem; }
    .card { background: var(--rc-surface); border: 1px solid var(--rc-border); border-radius: var(--rc-radius); padding: 1.25rem; box-shadow: var(--rc-shadow-sm); }
    .banner.error { background: #fef2f2; color: #991b1b; padding: 0.75rem 1rem; border-radius: var(--rc-radius-sm); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; min-width: 520px; border-collapse: collapse; font-size: 0.88rem; }
    th, td { text-align: left; padding: 0.65rem 0.6rem; border-bottom: 1px solid var(--rc-border); }
    th { font-size: 0.78rem; text-transform: uppercase; color: var(--rc-text-muted); }
    .badge { display: inline-block; padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: #dcfce7; color: #166534; }
    .badge.pending { background: #fef3c7; color: #92400e; }
    .badge.rejected { background: #fee2e2; color: #991b1b; }
    .actions { display: flex; gap: 0.4rem; }
    .btn-sm { border-radius: 6px; padding: 0.3rem 0.6rem; font-size: 0.78rem; font-weight: 600; cursor: pointer; border: 1px solid var(--rc-border); }
    .btn-sm.ok { background: #dcfce7; color: #166534; border-color: #86efac; }
    .btn-sm.danger { background: #fee2e2; color: #991b1b; border-color: #fca5a5; }
    .muted { color: var(--rc-text-muted); }
  `,
})
export class AdminRequestsPageComponent implements OnInit {
  private readonly api = inject(AdminActionRequestsService);
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);

  protected readonly isFr = computed(() => this.i18n.language() === 'fr');
  protected readonly requests = signal<AdminActionRequestDTO[]>([]);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.api.listRequests({ page: 1, limit: 50 }).subscribe({
      next: (res) => this.requests.set(res.data),
      error: () => this.error.set(this.isFr() ? 'Échec du chargement.' : 'Failed to load requests.'),
    });
  }

  protected approve(req: AdminActionRequestDTO): void {
    this.api.approveRequest(req.id).subscribe({
      next: () => this.load(),
      error: () => this.error.set(this.isFr() ? 'Approbation refusée.' : 'Approval failed.'),
    });
  }

  protected reject(req: AdminActionRequestDTO): void {
    this.api.rejectRequest(req.id).subscribe({
      next: () => this.load(),
      error: () => this.error.set(this.isFr() ? 'Rejet impossible.' : 'Rejection failed.'),
    });
  }
}
