import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const Config = {
  // Database
  database: {
    url: requireEnv('DATABASE_URL'),
    directUrl: requireEnv('DIRECT_URL'),
  },

  // Supabase
  supabase: {
    url: requireEnv('SUPABASE_URL'),
    jwtSecret: requireEnv('SUPABASE_JWT_SECRET'),
    serviceRoleKey: requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
  },

  // Server
  server: {
    host: process.env.HOST || 'localhost',
    port: parseInt(process.env.PORT || '3007', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  },

  // AppsFlyer S2S
  appsflyer: {
    devKey: process.env.APPSFLYER_DEV_KEY || '',
    appId: process.env.APPSFLYER_APP_ID || 'id6753584138',
    bundleId: process.env.APPSFLYER_BUNDLE_ID || 'smokeless.bundle',
  },

  // Superwall
  superwall: {
    webhookSecret: process.env.SUPERWALL_WEBHOOK_SECRET || '',
  },
};
