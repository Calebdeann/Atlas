import 'react-native-url-polyfill/auto'; // Required for React Native
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config } from '@/utils/env';

export const supabase = createClient(Config.supabaseUrl, Config.supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,           // Persist session in device storage
    autoRefreshToken: true,           // Auto-refresh before expiry
    persistSession: true,             // Remember login across app restarts
    detectSessionInUrl: false,        // Disable for mobile (web only)
  },
});
