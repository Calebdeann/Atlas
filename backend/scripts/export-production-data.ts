/**
 * Script to export all data from production Supabase
 * Run with: npx ts-node scripts/export-production-data.ts
 */

import * as fs from "fs";
import * as path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.join(__dirname, "../.env") });

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
}

const PROD_SUPABASE_URL = process.env.SUPABASE_URL;
const PROD_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function fetchAllFromTable(tableName: string): Promise<any[]> {
  const response = await fetch(
    `${PROD_SUPABASE_URL}/rest/v1/${tableName}?select=*`,
    {
      headers: {
        apikey: PROD_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${PROD_SERVICE_ROLE_KEY}`,
        Range: "0-999", // Get up to 1000 rows
      },
    }
  );

  if (!response.ok) {
    console.log(`  ⚠️  Could not fetch ${tableName}: ${response.status}`);
    return [];
  }

  return response.json();
}

async function getAuthUsers(): Promise<any[]> {
  const response = await fetch(
    `${PROD_SUPABASE_URL}/auth/v1/admin/users?per_page=1000`,
    {
      headers: {
        apikey: PROD_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${PROD_SERVICE_ROLE_KEY}`,
      },
    }
  );

  if (!response.ok) {
    console.log(`  ⚠️  Could not fetch auth users: ${response.status}`);
    return [];
  }

  const data = await response.json();
  return data.users || [];
}

async function main() {
  console.log("📤 Exporting Production Data\n");

  const exportDir = path.join(__dirname, "production-export");
  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }

  // Export auth users
  console.log("Fetching auth users...");
  const authUsers = await getAuthUsers();
  fs.writeFileSync(
    path.join(exportDir, "auth-users.json"),
    JSON.stringify(authUsers, null, 2)
  );
  console.log(`  ✅ Exported ${authUsers.length} auth users\n`);

  // Export profiles
  console.log("Fetching profiles...");
  const profiles = await fetchAllFromTable("profiles");
  fs.writeFileSync(
    path.join(exportDir, "profiles.json"),
    JSON.stringify(profiles, null, 2)
  );
  console.log(`  ✅ Exported ${profiles.length} profiles\n`);

  // Print summary
  console.log("=========================================");
  console.log("📊 Data Summary");
  console.log("=========================================\n");

  console.log(`Auth Users: ${authUsers.length}`);
  console.log(`Profiles: ${profiles.length}\n`);

  // Check for data that can be migrated
  console.log("Profile fields analysis:");
  if (profiles.length > 0) {
    const fields = Object.keys(profiles[0]);
    fields.forEach((field) => {
      const nonNull = profiles.filter((p) => p[field] !== null).length;
      console.log(`  ${field}: ${nonNull}/${profiles.length} have data`);
    });
  }

  // Print mapping suggestion
  console.log("\n=========================================");
  console.log("🔄 Suggested Field Mapping");
  console.log("=========================================\n");

  console.log("Production profiles → Dev schema:\n");
  console.log("  profiles.id → users.id (link to auth.users)");
  console.log("  profiles.name → onboarding_data.name");
  console.log("  profiles.age → onboarding_data.age");
  console.log("  profiles.quit_date → smokeless_timers.quitDate");
  console.log("  profiles.cigarettes_per_day → smokeless_timers.cigarettesPerDay");
  console.log("  profiles.cost_per_pack → smokeless_timers.costPerPack");
  console.log("  profiles.what_quitting → onboarding_data.whatToQuit");
  console.log("  profiles.is_premium → onboarding_data.subscriptionPurchased");
  console.log("\n  ⚠️  Fields without direct mapping:");
  console.log("    - gender");
  console.log("    - packs_per_week");
  console.log("    - currency");
  console.log("    - last_cigarette_date");
  console.log("    - ai_selfie_url, ai_healthy_url, motivational_photo_url");
  console.log("    - check_in_time");

  console.log(`\n✅ Data exported to: ${exportDir}`);
}

main().catch(console.error);
