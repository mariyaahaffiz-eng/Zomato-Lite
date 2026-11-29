// Moves the eight restaurants to Sector 32, Noida — without touching reviews.
//
// Why this exists: `npm run db:setup` drops every table, which would also wipe
// real reviews people have written. This script only UPDATEs location columns
// on rows that still hold the OLD Ludhiana data, so it is safe on live data
// and does nothing once a row has been moved — later edits are never undone.
//
//   npm run db:relocate         run it by hand (reads .env.local)
//   runs automatically before `npm run build` (see "prebuild" in package.json),
//   so a Vercel deploy brings the database in line with the code.
// In soft mode a problem is reported but never fails the build.
const soft = process.argv.includes("--soft");

try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local (e.g. on Vercel, where variables are injected). That is fine.
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.log("[relocate] DATABASE_URL not set — skipping location update.");
  process.exit(soft ? 0 : 1);
}

// Approximate demo positions; distances are measured from Sector 32.
const places = [
  { id: 1, area: "Sector 32", distanceKm: 0.2, latitude: 28.5655, longitude: 77.3375,
    address: "Sector 32, Noida, Uttar Pradesh 201301" },
  { id: 2, area: "Sector 18", distanceKm: 1.3, latitude: 28.5708, longitude: 77.3262,
    address: "14, Sector 18 Market, Noida, Uttar Pradesh 201301" },
  { id: 3, area: "Sector 29", distanceKm: 1.3, latitude: 28.5753, longitude: 77.3445,
    address: "8, Sector 29 Market, Noida, Uttar Pradesh 201301" },
  { id: 4, area: "Sector 27", distanceKm: 2.1, latitude: 28.584, longitude: 77.333,
    address: "3, Sector 27 Market, Noida, Uttar Pradesh 201301" },
  { id: 5, area: "Sector 34", distanceKm: 1.3, latitude: 28.5588, longitude: 77.3482,
    address: "22, Sector 34 Main Road, Noida, Uttar Pradesh 201301" },
  { id: 6, area: "Sector 35", distanceKm: 1.3, latitude: 28.5545, longitude: 77.3405,
    address: "5, Sector 35, Noida, Uttar Pradesh 201301" },
  { id: 7, area: "Sector 16", distanceKm: 2.4, latitude: 28.579, longitude: 77.3185,
    address: "11, Sector 16 Market, Noida, Uttar Pradesh 201301" },
  { id: 8, area: "Sector 33", distanceKm: 0.8, latitude: 28.5705, longitude: 77.3438,
    address: "2, Sector 33, Noida, Uttar Pradesh 201301" },
];

const OLD_DATA = "(address ILIKE '%Ludhiana%' OR address ILIKE '%Punjab%')";
const MAPS = "https://www.google.com/maps/search/?api=1&query=";

try {
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(databaseUrl);
  let moved = 0;

  for (const place of places) {
    // Only rows that still carry the old Ludhiana address are touched.
    const rows = await sql.query(
      `UPDATE restaurants
         SET area = $2, distance_km = $3, latitude = $4, longitude = $5,
             address = $6
       WHERE id = $1 AND ${OLD_DATA}
       RETURNING id`,
      [
        place.id,
        place.area,
        place.distanceKm,
        place.latitude,
        place.longitude,
        place.address,
      ],
    );
    moved += rows.length;
  }

  // Ludhiana Burrito is a burrito-and-wrap place, not a general "Indian" one.
  await sql.query(
    "UPDATE restaurants SET cuisine = $2 WHERE id = $1 AND cuisine = 'Indian'",
    [1, "Burritos & Wraps"],
  );

  // Keep each auto-generated "Open in Maps" link in step with the restaurant's
  // CURRENT name and area. Links that were pasted by hand (anything that does
  // not start with the auto-generated prefix) are left alone.
  const current = await sql.query(
    "SELECT id, name, area, map_url FROM restaurants WHERE map_url LIKE $1",
    [`${MAPS}%`],
  );
  let links = 0;
  for (const row of current) {
    const wanted = `${MAPS}${encodeURIComponent(`${row.name} ${row.area} Noida`)}`;
    if (row.map_url !== wanted) {
      await sql.query("UPDATE restaurants SET map_url = $2 WHERE id = $1", [
        row.id,
        wanted,
      ]);
      links += 1;
    }
  }

  console.log(
    `[relocate] ${moved} restaurants moved to Noida, ${links} map links refreshed.`,
  );
} catch (error) {
  console.error("[relocate] Could not update locations:", error.message);
  process.exit(soft ? 0 : 1);
}
