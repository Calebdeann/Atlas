/**
 * Environment configuration
 * All public env vars must be prefixed with EXPO_PUBLIC_
 */

export const Config = {
  // Supabase
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',

  // Backend API
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3007',

  // Feature flags
  devMode: process.env.EXPO_PUBLIC_DEV_MODE === 'true',
};

// Type-safe validation
if (!Config.supabaseUrl || !Config.supabaseAnonKey) {
  console.error('⚠️ Missing Supabase configuration in environment variables');
}
