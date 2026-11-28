// Moves the eight restaurants to Sector 32, Noida — without touching reviews.
//
// Why this exists: `npm run db:setup` drops every table, which would also wipe
// real reviews people have written. This script only UPDATEs five location
// columns on rows that already exist, so it is safe to run on live data, and
// safe to run twice (it ends in the same state).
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
    address: "Sector 32, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Ludhiana+Burrito+Sector+32+Noida" },
  { id: 2, area: "Sector 18", distanceKm: 1.3, latitude: 28.5708, longitude: 77.3262,
    address: "14, Sector 18 Market, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Punjab+Grill+House+Sector+18+Noida" },
  { id: 3, area: "Sector 29", distanceKm: 1.3, latitude: 28.5753, longitude: 77.3445,
    address: "8, Sector 29 Market, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=The+Green+Tiffin+Sector+29+Noida" },
  { id: 4, area: "Sector 27", distanceKm: 2.1, latitude: 28.584, longitude: 77.333,
    address: "3, Sector 27 Market, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Bombay+Sandwich+Co.+Sector+27+Noida" },
  { id: 5, area: "Sector 34", distanceKm: 1.3, latitude: 28.5588, longitude: 77.3482,
    address: "22, Sector 34 Main Road, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Curry+%26+Co.+Sector+34+Noida" },
  { id: 6, area: "Sector 35", distanceKm: 1.3, latitude: 28.5545, longitude: 77.3405,
    address: "5, Sector 35, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Saffron+Street+Sector+35+Noida" },
  { id: 7, area: "Sector 16", distanceKm: 2.4, latitude: 28.579, longitude: 77.3185,
    address: "11, Sector 16 Market, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Dosa+Junction+Sector+16+Noida" },
  { id: 8, area: "Sector 33", distanceKm: 0.8, latitude: 28.5705, longitude: 77.3438,
    address: "2, Sector 33, Noida, Uttar Pradesh 201301",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=The+Cake+Room+Sector+33+Noida" },
];

try {
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(databaseUrl);
  let updated = 0;

  for (const place of places) {
    const result = await sql.query(
      `UPDATE restaurants
         SET area = $2, distance_km = $3, latitude = $4, longitude = $5,
             address = $6, map_url = $7
       WHERE id = $1
       RETURNING id`,
      [
        place.id,
        place.area,
        place.distanceKm,
        place.latitude,
        place.longitude,
        place.address,
        place.mapUrl,
      ],
    );
    updated += result.length;
  }

  // Ludhiana Burrito is a burrito-and-wrap place, not a general "Indian" one.
  await sql.query("UPDATE restaurants SET cuisine = $2 WHERE id = $1", [
    1,
    "Burritos & Wraps",
  ]);

  console.log(`[relocate] ${updated} restaurants now located in Noida.`);
} catch (error) {
  console.error("[relocate] Could not update locations:", error.message);
  process.exit(soft ? 0 : 1);
}
