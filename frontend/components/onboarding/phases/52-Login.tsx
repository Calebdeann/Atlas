import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert, ActivityIndicator, Dimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Image } from 'expo-image';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { theme, brandColors } from '../../../constants/theme';
import { SvgXml } from 'react-native-svg';
import { SpeechBubble } from '../SpeechBubble';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { getInfluencerMode } from '../../../utils/influencerUtils';
import { getDeviceId } from '../../../lib/api';

const { height } = Dimensions.get('window');

// Google icon SVG
const GOOGLE_ICON_SVG = `<svg width="18" height="18" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/><path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/></g></svg>`;

interface LoginProps {
  onAuthSuccess?: () => void;
}

// Login - Final step with Google/Apple sign-in
export const Login: React.FC<LoginProps> = ({ onAuthSuccess }) => {
  const { goToPhase, onboardingData } = useOnboarding();
  const { signInWithGoogle, signInWithApple } = useAuth();
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [isDevLoading, setIsDevLoading] = useState(false);
  const hasSyncedRef = React.useRef(false);

  // Check if any login method is loading
  const isAnyLoading = isGoogleLoading || isAppleLoading || isDevLoading;

  // Check if Apple Sign In is available
  React.useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setIsAppleAvailable);
    }
  }, []);

  // Listen for auth state changes and sync data when user signs in
  React.useEffect(() => {
    console.log('[52-Login] Setting up auth state listener');
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[52-Login] Auth state changed:', event, 'hasSession:', !!session, 'hasSynced:', hasSyncedRef.current);

      if (event === 'SIGNED_IN' && session && !hasSyncedRef.current) {
        console.log('[52-Login] User signed in, syncing onboarding data');
        hasSyncedRef.current = true;

        // Sync data now that we have a valid session
        await syncOnboardingData();

        // Navigate to app
        setIsGoogleLoading(false);
        setIsAppleLoading(false);
        onAuthSuccess?.();
        await goToPhase('COMPLETE');
      }
    });

    return () => {
      console.log('[52-Login] Cleaning up auth state listener');
      subscription.unsubscribe();
    };
  }, [onAuthSuccess, goToPhase]);

  const handleGoogleSignIn = async () => {
    if (isAnyLoading) return; // Prevent multiple presses

    try {
      console.log('[52-Login] Google sign-in button pressed');
      setIsGoogleLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      console.log('[52-Login] Calling signInWithGoogle...');
      // Just trigger the OAuth flow - auth state listener will handle the rest
      await signInWithGoogle();
      console.log('[52-Login] signInWithGoogle returned (OAuth URL opened)');

      // Note: Don't sync data here - OAuth is async and session isn't ready yet
      // The AuthContext listener will handle navigation after successful auth
    } catch (error: any) {
      console.error('[52-Login] Google sign-in failed:', error);
      console.error('[52-Login] Error details:', JSON.stringify(error, null, 2));
      setIsGoogleLoading(false);
      Alert.alert('Sign In Failed', error.message || 'Failed to sign in with Google');
    }
  };

  const handleAppleSignIn = async () => {
    if (isAnyLoading) return; // Prevent multiple presses

    try {
      setIsAppleLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Just trigger the OAuth flow - auth state listener will handle the rest
      await signInWithApple();

      // Note: Don't sync data here - OAuth is async and session isn't ready yet
      // The AuthContext listener will handle navigation after successful auth
    } catch (error: any) {
      console.error('Apple sign-in failed:', error);
      setIsAppleLoading(false);
      if (error.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign In Failed', error.message || 'Failed to sign in with Apple');
      }
    }
  };

  const syncOnboardingData = async () => {
    const startTime = Date.now();
    console.log('[SYNC-TIMING] Starting syncOnboardingData...');

    try {
      // Get deviceId to link anonymous data to user account
      let t0 = Date.now();
      const deviceId = await getDeviceId();
      console.log(`[SYNC-TIMING] getDeviceId: ${Date.now() - t0}ms, deviceId: ${deviceId}`);

      // Check if influencer mode was used and get the skip code
      t0 = Date.now();
      let skipCode: string | undefined;
      const influencerMode = await getInfluencerMode();
      console.log(`[SYNC-TIMING] getInfluencerMode: ${Date.now() - t0}ms`);
      if (influencerMode) {
        skipCode = influencerMode.code;
        console.log('[52-Login] Influencer mode detected, will sync skip code:', skipCode);
      }

      // Get auth token once and reuse it
      t0 = Date.now();
      const token = await getAuthToken();
      console.log(`[SYNC-TIMING] getAuthToken: ${Date.now() - t0}ms`);
      console.log('[52-Login] Auth token available:', !!token);

      if (!token) {
        console.warn('[52-Login] No auth token available, skipping sync');
        return;
      }

      // Send onboarding data to backend (includes deviceId to link anonymous data)
      t0 = Date.now();
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/user/onboarding`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          deviceId, // Links anonymous onboarding data to this user
          name: onboardingData.name,
          age: onboardingData.age,
          ageStarted: onboardingData.whenStarted,
          whatToQuit: onboardingData.quitType,
          quitMotives: onboardingData.quitMotives,
          hardestPart: onboardingData.hardestPart,
          hasSignedVow: onboardingData.hasSignedVow,
          subscriptionPurchased: onboardingData.subscriptionPurchased,
          subscriptionType: onboardingData.subscriptionType,
          quitDate: onboardingData.quitDate ? new Date(onboardingData.quitDate) : new Date(),
          onboardingSkipCode: skipCode,
        }),
      });
      console.log(`[SYNC-TIMING] /user/onboarding API: ${Date.now() - t0}ms (status: ${response.status})`);

      if (!response.ok) {
        console.error('Failed to sync onboarding data');
      }

      // Also start the timer
      if (onboardingData.timerStarted) {
        t0 = Date.now();
        await fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/timer/start`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            quitDate: onboardingData.quitDate || new Date().toISOString(),
            cigarettesPerDay: onboardingData.cigarettesPerDay || 20,
            costPerPack: onboardingData.packCost || 10,
            cigarettesPerPack: 20,
          }),
        });
        console.log(`[SYNC-TIMING] /timer/start API: ${Date.now() - t0}ms`);
      }

      console.log(`[SYNC-TIMING] TOTAL syncOnboardingData: ${Date.now() - startTime}ms`);
    } catch (error) {
      console.error(`[SYNC-TIMING] FAILED after ${Date.now() - startTime}ms:`, error);
    }
  };

  const getAuthToken = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  };

  const handleDevSkip = async () => {
    if (isAnyLoading) return; // Prevent multiple presses

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    console.log('DEV: Logging in with test account');
    setIsDevLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: 'test@test.com',
        password: 'testtest',
      });
      if (error) {
        console.error('DEV login failed:', error.message);
        Alert.alert('DEV Login Failed', error.message);
        setIsDevLoading(false);
        return;
      }
      onAuthSuccess?.();
      await goToPhase('COMPLETE');
    } catch (err) {
      console.error('DEV login error:', err);
      setIsDevLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Centered mascot with speech bubble - same layout as MascotIntro */}
      <View style={styles.speechContainer}>
        {/* Speech bubble above Lessly */}
        <Animated.View entering={FadeIn.duration(300)} style={styles.speechBubbleWrapper}>
          <SpeechBubble
            text="One last step! Sign in to save your progress and start your smoke-free journey."
            animate={false}
            position="above"
          />
        </Animated.View>

        {/* Lessly image */}
        <Animated.View entering={FadeIn.delay(100).duration(400)}>
          <Image
            source={require('../../../assets/images/lessly/happy.png')}
            style={styles.mascot}
            contentFit="contain"
          />
        </Animated.View>
      </View>

      {/* Buttons at bottom */}
      <View style={styles.bottomContent}>
        <Animated.View entering={FadeInDown.delay(400).duration(600)}>
          <Text style={styles.disclaimer}>
            By signing in, you agree to our Terms of Service and Privacy Policy
          </Text>
        </Animated.View>

        <View style={styles.buttonContainer}>
          {/* DEV ONLY: Skip login button - First option in dev mode */}
          {__DEV__ && (
            <Animated.View entering={FadeInDown.delay(500).duration(600)}>
              <TouchableOpacity
                style={[styles.devSkipButton, isAnyLoading && styles.buttonDisabled]}
                onPress={handleDevSkip}
                activeOpacity={0.8}
                disabled={isAnyLoading}
              >
                {isDevLoading ? (
                  <>
                    <ActivityIndicator color="#6B7280" size="small" style={{ marginRight: 12 }} />
                    <Text style={styles.devSkipButtonText}>Signing in...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="code-slash" size={18} color="#6B7280" style={{ marginRight: 12 }} />
                    <Text style={styles.devSkipButtonText}>DEV: Skip Login</Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          <Animated.View entering={FadeInDown.delay(__DEV__ ? 600 : 500).duration(600)}>
            {/* Sign in with Google */}
            <TouchableOpacity
              style={[styles.googleButton, isAnyLoading && styles.buttonDisabled]}
              onPress={handleGoogleSignIn}
              activeOpacity={0.8}
              disabled={isAnyLoading}
            >
              {isGoogleLoading ? (
                <>
                  <ActivityIndicator color={brandColors.text} size="small" style={styles.loadingIndicator} />
                  <Text style={styles.googleButtonText}>Signing in...</Text>
                </>
              ) : (
                <>
                  <View style={styles.googleIconContainer}>
                    <SvgXml xml={GOOGLE_ICON_SVG} width={18} height={18} />
                  </View>
                  <Text style={styles.googleButtonText}>Sign in with Google</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Sign in with Apple - Custom button to match Google styling */}
          {isAppleAvailable && (
            <Animated.View entering={FadeInDown.delay(__DEV__ ? 700 : 600).duration(600)}>
              <TouchableOpacity
                style={[styles.appleButton, isAnyLoading && styles.buttonDisabled]}
                onPress={handleAppleSignIn}
                activeOpacity={0.8}
                disabled={isAnyLoading}
              >
                {isAppleLoading ? (
                  <>
                    <ActivityIndicator color="white" size="small" style={styles.loadingIndicator} />
                    <Text style={styles.appleButtonText}>Signing in...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="logo-apple" size={24} color="white" style={styles.appleIconContainer} />
                    <Text style={styles.appleButtonText}>Sign in with Apple</Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  // Speech variant layout (centered) - matches LesslyPhaseTemplate
  speechContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: height * 0.05,
  },
  speechBubbleWrapper: {
    marginBottom: theme.spacing.md,
  },
  mascot: {
    width: 200,
    height: 200,
  },
  bottomContent: {
    width: '100%',
  },
  disclaimer: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  buttonContainer: {
    gap: 8,
  },
  googleButton: {
    backgroundColor: brandColors.white,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderWidth: 1.5,
    borderColor: brandColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  googleIconContainer: {
    marginRight: 12,
  },
  googleButtonText: {
    color: brandColors.text,
    fontSize: 18,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
  },
  appleButton: {
    backgroundColor: '#000000',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
  },
  appleIconContainer: {
    marginRight: 12,
  },
  appleButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
  },
  loadingIndicator: {
    marginRight: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  devSkipButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderWidth: 1.5,
    borderColor: brandColors.border,
    borderStyle: 'dashed',
  },
  devSkipButtonText: {
    color: brandColors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
  },
});

export default Login;
