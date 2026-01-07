/**
 * Script to query the production Supabase database
 * Run with: npx ts-node scripts/query-production-db.ts
 */

import * as path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.join(__dirname, "../.env") });

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
}

const PROD_SUPABASE_URL = process.env.SUPABASE_URL;
const PROD_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

interface TableInfo {
  table_name: string;
  table_schema: string;
}

interface ColumnInfo {
  column_name: string;
  data_type: string;
  is_nullable: string;
  column_default: string | null;
}

async function supabaseQuery(query: string): Promise<any> {
  const response = await fetch(`${PROD_SUPABASE_URL}/rest/v1/rpc/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: PROD_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${PROD_SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Query failed: ${response.status} - ${text}`);
  }

  return response.json();
}

async function fetchTable(tableName: string, limit = 10): Promise<any[]> {
  const response = await fetch(
    `${PROD_SUPABASE_URL}/rest/v1/${tableName}?limit=${limit}`,
    {
      headers: {
        apikey: PROD_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${PROD_SERVICE_ROLE_KEY}`,
      },
    }
  );

  if (!response.ok) {
    const text = await response.text();
    console.log(`  ⚠️  Could not fetch ${tableName}: ${response.status}`);
    return [];
  }

  return response.json();
}

async function countTable(tableName: string): Promise<number> {
  const response = await fetch(
    `${PROD_SUPABASE_URL}/rest/v1/${tableName}?select=count`,
    {
      headers: {
        apikey: PROD_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${PROD_SERVICE_ROLE_KEY}`,
        Prefer: "count=exact",
      },
    }
  );

  const count = response.headers.get("content-range");
  if (count) {
    const match = count.match(/\/(\d+)/);
    return match && match[1] ? parseInt(match[1], 10) : 0;
  }
  return 0;
}

async function getAuthUsers(): Promise<any> {
  // Try to get auth users via the admin API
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
    const text = await response.text();
    console.log(`  ⚠️  Could not fetch auth users: ${response.status} - ${text}`);
    return null;
  }

  return response.json();
}

async function main() {
  console.log("🔍 Querying Production Supabase Database");
  console.log("=========================================");
  console.log(`URL: ${PROD_SUPABASE_URL}\n`);

  // Common table names to check (both auth and public schema)
  const tablesToCheck = [
    // Potential existing tables from production
    "users",
    "profiles",
    "user_profiles",
    "accounts",
    "subscriptions",
    // Tables from our dev schema
    "onboarding_data",
    "smokeless_timers",
    "relapses",
    "daily_check_ins",
    "craving_logs",
    "modules",
    "lessons",
    "user_lesson_progress",
    "therapist_messages",
    "posts",
    "replies",
    "post_likes",
    "reply_likes",
  ];

  console.log("📊 Checking Auth Users (Supabase Auth)...\n");
  const authData = await getAuthUsers();
  if (authData && authData.users) {
    console.log(`  ✅ Found ${authData.users.length} auth users!\n`);
    console.log("  Sample auth users:");
    authData.users.slice(0, 5).forEach((user: any, i: number) => {
      console.log(`    ${i + 1}. ${user.email || user.phone || user.id}`);
      console.log(`       ID: ${user.id}`);
      console.log(`       Created: ${user.created_at}`);
      console.log(`       Provider: ${user.app_metadata?.provider || "email"}`);
      console.log("");
    });

    if (authData.users.length > 5) {
      console.log(`    ... and ${authData.users.length - 5} more\n`);
    }
  } else {
    console.log("  ⚠️  Could not access auth users\n");
  }

  console.log("📋 Checking Public Tables...\n");

  for (const table of tablesToCheck) {
    try {
      const count = await countTable(table);
      if (count > 0) {
        console.log(`  ✅ ${table}: ${count} rows`);

        // Fetch sample data
        const sample = await fetchTable(table, 3);
        if (sample.length > 0) {
          console.log(`     Columns: ${Object.keys(sample[0]).join(", ")}`);
          console.log(`     Sample row: ${JSON.stringify(sample[0], null, 2).split("\n").join("\n     ")}`);
        }
        console.log("");
      } else {
        // Try fetching anyway - might be accessible but empty
        const data = await fetchTable(table, 1);
        if (Array.isArray(data)) {
          console.log(`  📭 ${table}: exists but empty (0 rows)`);
        }
      }
    } catch (e) {
      // Table doesn't exist or not accessible - skip silently
    }
  }

  // Output summary for migration planning
  console.log("\n=========================================");
  console.log("📝 Summary for Migration Planning");
  console.log("=========================================\n");

  if (authData && authData.users && authData.users.length > 0) {
    console.log(`Auth Users to migrate: ${authData.users.length}`);
    console.log("\nThese users can be linked to our schema by:");
    console.log("1. Creating entries in 'users' table with their auth.users.id");
    console.log("2. Their email is already in auth.users");
    console.log("\nUser IDs from auth.users:");
    authData.users.slice(0, 10).forEach((user: any) => {
      console.log(`  - ${user.id} (${user.email || "no email"})`);
    });
    if (authData.users.length > 10) {
      console.log(`  ... and ${authData.users.length - 10} more`);
    }
  }
}

main().catch(console.error);
