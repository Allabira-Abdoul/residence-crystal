import session from "express-session";
import pg from "pg";
import connectPgSimple from "connect-pg-simple";

const PgSession = connectPgSimple(session);

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  ssl: {
    rejectUnauthorized: true
  }
});

export const sessionMiddleware = session({
  name: "residence.sid",

  store: new PgSession({
    pool,
    tableName: "user_sessions",
    createTableIfMissing: true
  }),

  secret: process.env.SESSION_SECRET!,

  resave: false,
  saveUninitialized: false,

  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
});