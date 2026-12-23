import { pool } from '../../config/session.js';

/**
 * Revokes all server-side sessions for the given userId in PostgreSQL.
 * Safe no-op if the session table does not yet exist (e.g., fresh database).
 */
export async function invalidateUserSessions(userId: string): Promise<void> {
  try {
    await pool.query(
      `DELETE FROM "user_sessions" WHERE (sess->>'userId') = $1`,
      [userId],
    );
  } catch (err) {
    // Ignore undefined_table (42P01) on fresh environments without sessions yet
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: unknown }).code === '42P01'
    ) {
      return;
    }
    throw err;
  }
}
