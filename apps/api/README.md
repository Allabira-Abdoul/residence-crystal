# Residence Crystal API — User Management & RBAC

Backend user management and role-based access control using Node.js, Express 5, TypeScript, PostgreSQL, Prisma 7, and session-based authentication (`express-session` + `connect-pg-simple`).

## Architecture

- **`User` is independent of `Property`**: users can be created with zero property assignments.
- **Four global roles** (`Role` enum): `ADMIN`, `OWNER`, `CLERK`, `ACCOUNTANT`.
- **Two-level lifecycle**:
  - Global account status (`User.status`, `User.deletedAt`) controlled by `ADMIN` (with target-admin approval required when blocking/soft-deleting another `ADMIN`).
  - Property membership status (`PropertyMembership.status`, `PropertyMembership.deletedAt`) controlled by `OWNER` (own property only) or `ADMIN`.
- **Audit logging** (`AuditLog`) records sensitive user, property, membership, and approval actions without storing passwords, hashes, cookies, or tokens.

## Setup & Migrations

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `SESSION_SECRET`, and (for seeding) `INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD`.
2. Generate the Prisma client and apply migrations:
   ```bash
   npm exec -w @residence-crystal/api -- prisma generate
   npm exec -w @residence-crystal/api -- prisma migrate dev --name init_user_management
   ```
3. Seed the initial administrator (reads credentials from env vars only):
   ```bash
   npm exec -w @residence-crystal/api -- tsx prisma/seed.ts
   ```
4. Run tests and build:
   ```bash
   npm test -w @residence-crystal/api
   npm run build -w @residence-crystal/api
   ```

## API Endpoints

### Interactive API documentation

When the API is running, open `/api/docs` for the Swagger UI or `/api/openapi.json` to download the OpenAPI 3.0 specification. Authenticated operations use the session cookie created by login.

### Auth (`/api/auth`)
- `POST /api/auth/login` — Authenticate with email/password (regenerates session, sets HTTP-only cookie).
- `POST /api/auth/logout` — Destroy session and clear cookie.
- `GET /api/auth/me` — Return current authenticated user DTO.
- `POST /api/auth/accept-invitation` — Complete onboarding using a one-time expiring invitation token.
- `POST /api/auth/change-password` — Change password and invalidate all active sessions.

### Users — ADMIN only (`/api/users`)
- `POST /api/users` — Create a user of any role without requiring a property.
- `GET /api/users` — List/search users with pagination (`page`, `limit`, `search`, `role`, `status`).
- `GET /api/users/:userId` — View user DTO (never exposes `passwordHash`).
- `PATCH /api/users/:userId` — Update user profile or role (cannot change own role).
- `PATCH /api/users/:userId/block` — Globally block a non-admin user and revoke sessions.
- `PATCH /api/users/:userId/unblock` — Globally unblock a user.
- `DELETE /api/users/:userId` — Soft-delete a non-admin user and revoke sessions.

### Properties & Memberships (`/api/properties`)
- `POST /api/properties` (`ADMIN`) — Create a property.
- `GET /api/properties` — List properties (all for `ADMIN`; assigned active only for others).
- `GET /api/properties/:propertyId` — Restricted summary + assignments DTO.
- `PATCH /api/properties/:propertyId/block` (`ADMIN`) — Block a property.
- `PATCH /api/properties/:propertyId/unblock` (`ADMIN`) — Unblock a property.
- `DELETE /api/properties/:propertyId` (`ADMIN`) — Soft-delete a property.
- `POST /api/properties/:propertyId/users` (`ADMIN` or property `OWNER`) — Create user + membership (`OWNER` limited to `CLERK` and `ACCOUNTANT`).
- `GET /api/properties/:propertyId/users` — List assigned users.
- `GET /api/properties/:propertyId/users/:userId` — View assigned user.
- `PATCH /api/properties/:propertyId/users/:userId/block` — Block membership only (does not affect global account or other properties).
- `PATCH /api/properties/:propertyId/users/:userId/unblock` — Unblock membership.
- `DELETE /api/properties/:propertyId/users/:userId` — Soft-delete membership only.
- `POST /api/properties/:propertyId/assignments` — Assign an existing user to a property.
- `GET /api/properties/:propertyId/assignments` — List property assignments.
- `DELETE /api/properties/:propertyId/assignments/:userId` — Soft-delete an assignment.

### Admin Approval Requests (`/api/admin-action-requests`, `ADMIN` only)
- `POST /api/admin-action-requests` — Request `BLOCK_USER` or `SOFT_DELETE_USER` on another `ADMIN`.
- `GET /api/admin-action-requests` — List requests (`page`, `limit`, `status`).
- `GET /api/admin-action-requests/:requestId` — View request details.
- `PATCH /api/admin-action-requests/:requestId/approve` — Target `ADMIN` only; executes action atomically, revokes sessions, audits.
- `PATCH /api/admin-action-requests/:requestId/reject` — Target `ADMIN` only; leaves account unchanged and audits.
