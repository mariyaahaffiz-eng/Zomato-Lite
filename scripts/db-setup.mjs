import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error(
    "DATABASE_URL is missing. Put it in .env.local, then run: npm run db:setup",
  );
  process.exit(1);
}

const sql = neon(databaseUrl);
const here = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(here, "..", "db", "schema.sql");
const schema = await readFile(schemaPath, "utf8");

// The Neon HTTP driver runs one statement per call, so split the file on
// semicolons. The schema has no semicolons inside strings.
const statements = schema
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}

console.log("Schema applied and seed data inserted.\n");

const restaurants = await sql.query(
  "SELECT id, name, cuisine, area FROM restaurants ORDER BY id",
);
const reviews = await sql.query(
  "SELECT id, restaurant_id, rating, comment, created_at FROM reviews ORDER BY id",
);

console.log("restaurants");
console.table(restaurants);

console.log("reviews");
console.table(reviews);

console.log(
  "\nNotice: there is no average_rating column and no latest_review column.",
);
console.log(
  "Both are computed from these review rows every time the page asks for them.",
);
