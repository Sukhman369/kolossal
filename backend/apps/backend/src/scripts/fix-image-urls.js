const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

async function fixUrls() {
  const envPath = fs.existsSync(".env") ? ".env" : path.join(__dirname, "../../.env");
  if (!fs.existsSync(envPath)) {
    console.error("Could not find .env file!");
    process.exit(1);
  }

  const envLines = fs.readFileSync(envPath, "utf8").split("\n");
  let dbUrl = "";
  let backendUrl = "https://api.beyondhumansshop.com";

  for (const line of envLines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("DATABASE_URL=")) {
      dbUrl = trimmed.replace("DATABASE_URL=", "").trim();
    }
    if (trimmed.startsWith("MEDUSA_BACKEND_URL=")) {
      backendUrl = trimmed.replace("MEDUSA_BACKEND_URL=", "").trim().replace(/\/$/, "");
    }
  }

  if (!dbUrl) {
    console.error("DATABASE_URL not found in .env!");
    process.exit(1);
  }

  console.log(`Connecting to database...`);
  console.log(`Replacing "http://localhost:9000" with "${backendUrl}"...`);

  const client = new Client({ connectionString: dbUrl });
  await client.connect();

  const res1 = await client.query(
    "UPDATE product SET thumbnail = REPLACE(thumbnail, 'http://localhost:9000', $1) WHERE thumbnail LIKE 'http://localhost:9000%';",
    [backendUrl]
  );

  const res2 = await client.query(
    "UPDATE image SET url = REPLACE(url, 'http://localhost:9000', $1) WHERE url LIKE 'http://localhost:9000%';",
    [backendUrl]
  );

  const res3 = await client.query(
    `UPDATE post
     SET cover_image = jsonb_set(
       cover_image,
       '{url}',
       to_jsonb(REPLACE(cover_image->>'url', 'http://localhost:9000', $1))
     )
     WHERE cover_image->>'url' LIKE 'http://localhost:9000%';`,
    [backendUrl]
  );

  console.log(`\nSuccessfully updated:`);
  console.log(`- ${res1.rowCount} product thumbnail(s)`);
  console.log(`- ${res2.rowCount} product image(s)`);
  console.log(`- ${res3.rowCount} blog post cover image(s)`);
  console.log(`\nAll URLs are now live pointing to: ${backendUrl}/static/...`);

  await client.end();
}

fixUrls().catch((err) => {
  console.error("Migration error:", err.message);
  process.exit(1);
});
