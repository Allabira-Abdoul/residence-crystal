import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { I18nService } from '../../../core/i18n/i18n.service';
import { PermissionService } from '../../../core/services/permission.service';
import { PropertyContextService } from '../../../core/services/property-context.service';
import {
  PropertyAssignmentDTO,
  UserDTO,
  UserRole,
} from '../../../shared/models/api.models';
import { AdminActionRequestsService } from '../../admin-action-requests/services/admin-action-requests.service';
import { PropertiesService } from '../../properties/services/properties.service';
import { UsersService } from '../services/users.service';

@Component({
  selector: 'app-users-page',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>
            {{
              permissions.isAdmin()
                ? isFr()
                  ? 'Gestion des utilisateurs (Plateforme)'
                  : 'User Management (Platform)'
                : isFr()
                  ? 'Utilisateurs de la propriété'
                  : 'Property Users'
            }}
          </h1>
          <p>
            {{
              permissions.isAdmin()
                ? isFr()
                  ? 'Créez et gérez les comptes indépendamment des propriétés.'
                  : 'Create and manage global accounts independently of properties.'
                : isFr()
                  ? 'Les actions ci-dessous affectent uniquement l’accès à la propriété sélectionnée.'
                  : 'Actions below affect access to the selected property only.'
            }}
          </p>
        </div>
        <button type="button" class="btn-primary" (click)="showCreate.set(!showCreate())">
          {{ showCreate() ? (isFr() ? 'Fermer' : 'Close') : isFr() ? 'Nouvel utilisateur' : 'New user' }}
        </button>
      </header>

      @if (message(); as msg) {
        <div class="banner success">{{ msg }}</div>
      }
      @if (error(); as err) {
        <div class="banner error">{{ err }}</div>
      }

      @if (showCreate()) {
        <section class="card">
          <h2>{{ isFr() ? 'Créer un utilisateur' : 'Create user' }}</h2>
          <form [formGroup]="createForm" (ngSubmit)="submitCreate()" class="form-grid">
            <label>
              {{ isFr() ? 'Prénom' : 'First name' }}
              <input formControlName="firstName" type="text" />
            </label>
            <label>
              {{ isFr() ? 'Nom' : 'Last name' }}
              <input formControlName="lastName" type="text" />
            </label>
            <label>
              Email
              <input formControlName="email" type="email" />
            </label>
            <label>
              {{ isFr() ? 'Téléphone (optionnel)' : 'Phone (optional)' }}
              <input formControlName="phoneNumber" type="text" />
            </label>
            <label>
              {{ isFr() ? 'Rôle' : 'Role' }}
              <select formControlName="role">
                @for (r of permissions.creatableRoles(); track r) {
                  <option [value]="r">{{ r }}</option>
                }
              </select>
            </label>
            <div class="form-actions">
              <button type="submit" class="btn-primary" [disabled]="submitting()">
                {{ submitting() ? '...' : isFr() ? 'Créer le compte' : 'Create account' }}
              </button>
            </div>
          </form>
        </section>
      }

      @if (permissions.isAdmin()) {
        <section class="card">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{{ isFr() ? 'Nom' : 'Name' }}</th>
                  <th>Email</th>
                  <th>{{ isFr() ? 'Rôle' : 'Role' }}</th>
                  <th>{{ isFr() ? 'Statut global' : 'Global Status' }}</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (u of globalUsers(); track u.id) {
                  <tr>
                    <td>{{ u.firstName }} {{ u.lastName }}</td>
                    <td>{{ u.email }}</td>
                    <td><span class="badge">{{ u.role }}</span></td>
                    <td><span class="badge" [class.blocked]="u.status === 'BLOCKED'">{{ u.status }}</span></td>
                    <td class="actions">
                      @if (u.id === auth.user()?.id) {
                        <span class="muted">{{ isFr() ? 'Vous' : 'You' }}</span>
                      } @else if (u.role === 'ADMIN') {
                        <button type="button" class="btn-sm warn" (click)="requestAdminBlock(u)">
                          {{ isFr() ? 'Demander blocage' : 'Request block' }}
                        </button>
                      } @else if (u.status === 'ACTIVE') {
                        <button type="button" class="btn-sm warn" (click)="blockGlobal(u)">
                          {{ isFr() ? 'Bloquer compte' : 'Block account' }}
                        </button>
                      } @else {
                        <button type="button" class="btn-sm" (click)="unblockGlobal(u)">
                          {{ isFr() ? 'Débloquer' : 'Unblock' }}
                        </button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="muted">{{ isFr() ? 'Aucun utilisateur.' : 'No users found.' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      } @else {
        @if (!propertyContext.selectedPropertyId()) {
          <section class="card empty">
            {{
              isFr()
                ? 'Aucune propriété assignée à votre compte pour le moment.'
                : 'No property is currently assigned to your account.'
            }}
          </section>
        } @else {
          <section class="card">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{{ isFr() ? 'Nom' : 'Name' }}</th>
                    <th>Email</th>
                    <th>{{ isFr() ? 'Rôle' : 'Role' }}</th>
                    <th>{{ isFr() ? 'Accès propriété' : 'Property Access' }}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (m of propertyUsers(); track m.membershipId) {
                    <tr>
                      <td>{{ m.user.firstName }} {{ m.user.lastName }}</td>
                      <td>{{ m.user.email }}</td>
                      <td><span class="badge">{{ m.user.role }}</span></td>
                      <td><span class="badge" [class.blocked]="m.status === 'BLOCKED'">{{ m.status }}</span></td>
                      <td class="actions">
                        @if (m.user.role === 'CLERK' || m.user.role === 'ACCOUNTANT') {
                          @if (m.status === 'ACTIVE') {
                            <button type="button" class="btn-sm warn" (click)="blockMembership(m)">
                              {{ isFr() ? 'Bloquer accès' : 'Block access' }}
                            </button>
                          } @else {
                            <button type="button" class="btn-sm" (click)="unblockMembership(m)">
                              {{ isFr() ? 'Réactiver' : 'Unblock' }}
                            </button>
                          }
                          <button type="button" class="btn-sm danger" (click)="removeMembership(m)">
                            {{ isFr() ? 'Retirer' : 'Remove' }}
                          </button>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="muted">{{ isFr() ? 'Aucun membre.' : 'No members found.' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }
      }
    </div>
  `,
  styles: `
    .page { display: grid; gap: 1.25rem; }
    .page-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
    .page-header h1 { margin: 0; font-size: 1.5rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--rc-text-muted); font-size: 0.9rem; }
    .card { background: var(--rc-surface); border: 1px solid var(--rc-border); border-radius: var(--rc-radius); padding: 1.25rem; box-shadow: var(--rc-shadow-sm); }
    .card.empty { text-align: center; color: var(--rc-text-muted); padding: 2rem; }
    .banner { padding: 0.75rem 1rem; border-radius: var(--rc-radius-sm); font-size: 0.88rem; }
    .banner.success { background: #dcfce7; color: #166534; }
    .banner.error { background: #fef2f2; color: #991b1b; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.9rem; margin-top: 0.75rem; }
    .form-grid label { display: grid; gap: 0.35rem; font-size: 0.84rem; font-weight: 600; }
    .form-grid input, .form-grid select { padding: 0.55rem 0.75rem; border: 1px solid var(--rc-border); border-radius: var(--rc-radius-sm); }
    .form-actions { display: flex; align-items: flex-end; }
    .btn-primary { background: var(--rc-primary); color: #fff; border: none; border-radius: var(--rc-radius-sm); padding: 0.6rem 1rem; font-weight: 600; cursor: pointer; }
    .btn-sm { background: var(--rc-surface-muted); border: 1px solid var(--rc-border); border-radius: 6px; padding: 0.3rem 0.6rem; font-size: 0.78rem; font-weight: 600; cursor: pointer; }
    .btn-sm.warn { color: #92400e; background: #fef3c7; border-color: #fcd34d; }
    .btn-sm.danger { color: #991b1b; background: #fee2e2; border-color: #fca5a5; }
    .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    table { width: 100%; min-width: 560px; border-collapse: collapse; font-size: 0.88rem; }
    th, td { text-align: left; padding: 0.65rem 0.6rem; border-bottom: 1px solid var(--rc-border); }
    th { font-size: 0.78rem; text-transform: uppercase; color: var(--rc-text-muted); }
    .badge { display: inline-block; padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: #e0f2fe; color: #075985; }
    .badge.blocked { background: #fee2e2; color: #991b1b; }
    .actions { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .muted { color: var(--rc-text-muted); }
  `,
})
export class UsersPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly usersApi = inject(UsersService);
  private readonly propertiesApi = inject(PropertiesService);
  private readonly adminRequestsApi = inject(AdminActionRequestsService);
  protected readonly auth = inject(AuthService);
  protected readonly permissions = inject(PermissionService);
  protected readonly propertyContext = inject(PropertyContextService);
  protected readonly i18n = inject(I18nService);

  protected readonly isFr = computed(() => this.i18n.language() === 'fr');
  protected readonly showCreate = signal(false);
  protected readonly submitting = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly globalUsers = signal<UserDTO[]>([]);
  protected readonly propertyUsers = signal<PropertyAssignmentDTO[]>([]);

  protected readonly createForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
    role: ['CLERK' as UserRole, [Validators.required]],
  });

  constructor() {
    effect(() => {
      const propId = this.propertyContext.selectedPropertyId();
      if (!this.permissions.isAdmin() && propId) {
        this.loadPropertyUsers(propId);
      }
    });
  }

  ngOnInit(): void {
    if (this.permissions.isAdmin()) {
      this.loadGlobalUsers();
    }
  }

  private loadGlobalUsers(): void {
    this.usersApi.listUsers({ page: 1, limit: 50 }).subscribe({
      next: (res) => this.globalUsers.set(res.data),
      error: () => this.error.set(this.isFr() ? 'Échec du chargement des utilisateurs.' : 'Failed to load users.'),
    });
  }

  private loadPropertyUsers(propertyId: string): void {
    this.propertiesApi.listPropertyUsers(propertyId, { page: 1, limit: 50 }).subscribe({
      next: (res) => this.propertyUsers.set(res.data),
      error: () => this.error.set(this.isFr() ? 'Échec du chargement des membres.' : 'Failed to load property users.'),
    });
  }

  protected submitCreate(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    this.message.set(null);
    const value = this.createForm.getRawValue();
    const payload = {
      firstName: value.firstName,
      lastName: value.lastName,
      email: value.email,
      phoneNumber: value.phoneNumber || null,
      role: value.role,
    };

    if (this.permissions.isAdmin()) {
      this.usersApi.createUser(payload).subscribe({
        next: () => {
          this.submitting.set(false);
          this.showCreate.set(false);
          this.createForm.reset({ role: 'CLERK', firstName: '', lastName: '', email: '', phoneNumber: '' });
          this.message.set(
            this.isFr()
              ? 'Compte créé. Une invitation de configuration du mot de passe a été initialisée.'
              : 'Account created. A password setup invitation has been initiated.',
          );
          this.loadGlobalUsers();
        },
        error: () => {
          this.submitting.set(false);
          this.error.set(this.isFr() ? 'Impossible de créer ce compte.' : 'Unable to create user account.');
        },
      });
      return;
    }

    const propId = this.propertyContext.selectedPropertyId();
    if (!propId) {
      this.submitting.set(false);
      return;
    }
    this.propertiesApi.createPropertyUser(propId, payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.showCreate.set(false);
        this.createForm.reset({ role: 'CLERK', firstName: '', lastName: '', email: '', phoneNumber: '' });
        this.message.set(
          this.isFr()
            ? 'Membre créé et assigné à la propriété sélectionnée.'
            : 'Member created and assigned to the selected property.',
        );
        this.loadPropertyUsers(propId);
      },
      error: () => {
        this.submitting.set(false);
        this.error.set(this.isFr() ? 'Impossible de créer ce membre.' : 'Unable to create property user.');
      },
    });
  }

  protected blockGlobal(user: UserDTO): void {
    const ok = confirm(
      this.isFr()
        ? `Bloquer globalement le compte de ${user.firstName} ${user.lastName} ? L’utilisateur perdra l’accès à toute la plateforme.`
        : `Globally block ${user.firstName} ${user.lastName}? They will lose access to the entire platform.`,
    );
    if (!ok) return;
    this.usersApi.blockUser(user.id).subscribe({
      next: () => this.loadGlobalUsers(),
      error: () => this.error.set(this.isFr() ? 'Action refusée.' : 'Action failed.'),
    });
  }

  protected unblockGlobal(user: UserDTO): void {
    this.usersApi.unblockUser(user.id).subscribe({
      next: () => this.loadGlobalUsers(),
      error: () => this.error.set(this.isFr() ? 'Action refusée.' : 'Action failed.'),
    });
  }

  protected requestAdminBlock(user: UserDTO): void {
    const ok = confirm(
      this.isFr()
        ? `Envoyer une demande d’approbation pour bloquer l’administrateur ${user.firstName} ${user.lastName} ?`
        : `Submit an approval request to block administrator ${user.firstName} ${user.lastName}?`,
    );
    if (!ok) return;
    this.adminRequestsApi
      .createRequest({ targetUserId: user.id, action: 'BLOCK_USER' })
      .subscribe({
        next: () =>
          this.message.set(
            this.isFr()
              ? 'Demande d’approbation créée et en attente de décision.'
              : 'Approval request created and awaiting target admin decision.',
          ),
        error: () => this.error.set(this.isFr() ? 'Impossible de créer la demande.' : 'Could not create request.'),
      });
  }

  protected blockMembership(m: PropertyAssignmentDTO): void {
    const propId = this.propertyContext.selectedPropertyId();
    if (!propId) return;
    const ok = confirm(
      this.isFr()
        ? `Bloquer l’accès de ${m.user.firstName} ${m.user.lastName} à cette propriété uniquement ?`
        : `Block ${m.user.firstName} ${m.user.lastName}'s access to this property only?`,
    );
    if (!ok) return;
    this.propertiesApi.blockMembership(propId, m.userId).subscribe({
      next: () => this.loadPropertyUsers(propId),
      error: () => this.error.set(this.isFr() ? 'Action refusée.' : 'Action failed.'),
    });
  }

  protected unblockMembership(m: PropertyAssignmentDTO): void {
    const propId = this.propertyContext.selectedPropertyId();
    if (!propId) return;
    this.propertiesApi.unblockMembership(propId, m.userId).subscribe({
      next: () => this.loadPropertyUsers(propId),
      error: () => this.error.set(this.isFr() ? 'Action refusée.' : 'Action failed.'),
    });
  }

  protected removeMembership(m: PropertyAssignmentDTO): void {
    const propId = this.propertyContext.selectedPropertyId();
    if (!propId) return;
    const ok = confirm(
      this.isFr()
        ? `Retirer ${m.user.firstName} ${m.user.lastName} de cette propriété ? Son compte global reste actif.`
        : `Remove ${m.user.firstName} ${m.user.lastName} from this property? Their global account stays active.`,
    );
    if (!ok) return;
    this.propertiesApi.removeMembership(propId, m.userId).subscribe({
      next: () => this.loadPropertyUsers(propId),
      error: () => this.error.set(this.isFr() ? 'Action refusée.' : 'Action failed.'),
    });
  }
}
