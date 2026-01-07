import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform } from 'react-native';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { appsFlyerService } from '@/services/appsflyer';
import { mixpanelService } from '@/services/mixpanel';
import { tiktokService } from '@/services/tiktok';
import * as AppleAuthentication from 'expo-apple-authentication';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, onboardingData?: any) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      // Set customer user ID in analytics if user exists
      if (session?.user?.id) {
        appsFlyerService.setCustomerUserId(session.user.id);
        mixpanelService.identify(session.user.id);
        tiktokService.identify(session.user.id, session.user.email);

        // Sync AppsFlyer ID to backend for server-side attribution
        if (session.access_token) {
          appsFlyerService.syncAppsFlyerIdToBackend(session.access_token);
        }
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Set customer user ID in analytics when user signs in
        if (event === 'SIGNED_IN' && session?.user?.id) {
          appsFlyerService.setCustomerUserId(session.user.id);
          mixpanelService.identify(session.user.id);
          tiktokService.identify(session.user.id, session.user.email);

          // Sync AppsFlyer ID to backend for server-side attribution
          if (session.access_token) {
            appsFlyerService.syncAppsFlyerIdToBackend(session.access_token);
          }
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Track login event
    appsFlyerService.trackLogin('email');
    tiktokService.trackLogin('email');
  };

  const signUp = async (email: string, password: string, onboardingData?: any) => {
    // Call backend to create account with onboarding data
    const response = await fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        onboardingData,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Signup failed');
    }

    // Now sign in
    await signIn(email, password);

    // Track sign up event
    appsFlyerService.trackSignUp('email');
    tiktokService.trackSignUp('email');
    mixpanelService.trackSignup('email');
  };

  const signInWithGoogle = async () => {
    console.log('[GoogleSignIn] Starting native Google Sign In flow...');

    // Check Play Services on Android
    if (Platform.OS === 'android') {
      console.log('[GoogleSignIn] Checking Play Services...');
      await GoogleSignin.hasPlayServices();
    }

    // Trigger native Google Sign In
    console.log('[GoogleSignIn] Calling GoogleSignin.signIn()...');
    const userInfo = await GoogleSignin.signIn();
    console.log('[GoogleSignIn] Got userInfo:', { hasIdToken: !!userInfo.data?.idToken });

    const idToken = userInfo.data?.idToken;
    if (!idToken) {
      throw new Error('No ID token received from Google');
    }

    // Sign in with Supabase using the Google ID token
    // Note: "Skip nonce checks" must be enabled in Supabase dashboard for iOS
    console.log('[GoogleSignIn] Calling supabase.auth.signInWithIdToken...');
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
    });

    console.log('[GoogleSignIn] Supabase response:', { hasSession: !!data.session, error });

    if (error) {
      console.error('[GoogleSignIn] Supabase error:', error.message);
      throw error;
    }

    // Track Google login
    appsFlyerService.trackLogin('google');
    tiktokService.trackLogin('google');
    mixpanelService.trackLogin('google');
  };

  const signInWithApple = async () => {
    if (Platform.OS !== 'ios') {
      throw new Error('Apple Sign In is only available on iOS');
    }

    // Get the native Apple credential
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      throw new Error('No identity token received from Apple');
    }

    // Sign in with Supabase using the Apple identity token
    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });

    if (error) throw error;

    // Track Apple login
    appsFlyerService.trackLogin('apple');
    tiktokService.trackLogin('apple');
    mixpanelService.trackLogin('apple');
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    // Clear local storage and reset analytics
    await AsyncStorage.clear();
    await mixpanelService.reset();
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        signIn,
        signUp,
        signInWithGoogle,
        signInWithApple,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
