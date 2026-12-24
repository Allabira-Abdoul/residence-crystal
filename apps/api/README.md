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

When the API is running, open `/api/v1/docs` for the Swagger UI or `/api/v1/openapi.json` to download the OpenAPI 3.0 specification. Authenticated operations use the session cookie created by login.

### Auth (`/api/v1/auth`)
- `POST /api/v1/auth/login` — Authenticate with email/password (regenerates session, sets HTTP-only cookie).
- `POST /api/v1/auth/logout` — Destroy session and clear cookie.
- `GET /api/v1/auth/me` — Return current authenticated user DTO.
- `POST /api/v1/auth/accept-invitation` — Complete onboarding using a one-time expiring invitation token.
- `POST /api/v1/auth/change-password` — Change password and invalidate all active sessions.

### Users — ADMIN only (`/api/v1/users`)
- `POST /api/v1/users` — Create a user of any role without requiring a property.
- `GET /api/v1/users` — List/search users with pagination (`page`, `limit`, `search`, `role`, `status`).
- `GET /api/v1/users/:userId` — View user DTO (never exposes `passwordHash`).
- `PATCH /api/v1/users/:userId` — Update user profile or role (cannot change own role).
- `PATCH /api/v1/users/:userId/block` — Globally block a non-admin user and revoke sessions.
- `PATCH /api/v1/users/:userId/unblock` — Globally unblock a user.
- `DELETE /api/v1/users/:userId` — Soft-delete a non-admin user and revoke sessions.

### Properties & Memberships (`/api/v1/properties`)
- `POST /api/v1/properties` (`ADMIN`) — Create a property.
- `GET /api/v1/properties` — List properties (all for `ADMIN`; assigned active only for others).
- `GET /api/v1/properties/:propertyId` — Restricted summary + assignments DTO.
- `PATCH /api/v1/properties/:propertyId/block` (`ADMIN`) — Block a property.
- `PATCH /api/v1/properties/:propertyId/unblock` (`ADMIN`) — Unblock a property.
- `DELETE /api/v1/properties/:propertyId` (`ADMIN`) — Soft-delete a property.
- `POST /api/v1/properties/:propertyId/users` (`ADMIN` or property `OWNER`) — Create user + membership (`OWNER` limited to `CLERK` and `ACCOUNTANT`).
- `GET /api/v1/properties/:propertyId/users` — List assigned users.
- `GET /api/v1/properties/:propertyId/users/:userId` — View assigned user.
- `PATCH /api/v1/properties/:propertyId/users/:userId/block` — Block membership only (does not affect global account or other properties).
- `PATCH /api/v1/properties/:propertyId/users/:userId/unblock` — Unblock membership.
- `DELETE /api/v1/properties/:propertyId/users/:userId` — Soft-delete membership only.
- `POST /api/v1/properties/:propertyId/assignments` — Assign an existing user to a property.
- `GET /api/v1/properties/:propertyId/assignments` — List property assignments.
- `DELETE /api/v1/properties/:propertyId/assignments/:userId` — Soft-delete an assignment.

### Admin Approval Requests (`/api/v1/admin-action-requests`, `ADMIN` only)
- `POST /api/v1/admin-action-requests` — Request `BLOCK_USER` or `SOFT_DELETE_USER` on another `ADMIN`.
- `GET /api/v1/admin-action-requests` — List requests (`page`, `limit`, `status`).
- `GET /api/v1/admin-action-requests/:requestId` — View request details.
- `PATCH /api/v1/admin-action-requests/:requestId/approve` — Target `ADMIN` only; executes action atomically, revokes sessions, audits.
- `PATCH /api/v1/admin-action-requests/:requestId/reject` — Target `ADMIN` only; leaves account unchanged and audits.
