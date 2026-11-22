import { neon } from "@neondatabase/serverless";

/**
 * Creates a database client on demand.
 *
 * Kept lazy on purpose: `next build` can evaluate route files without a
 * database connection, so we only fail when a request actually needs data.
 */
export function getSql() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local locally, or to the Vercel project's environment variables.",
    );
  }

  return neon(url);
}
