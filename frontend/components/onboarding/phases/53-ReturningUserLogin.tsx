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
import { useAppSuperwall } from '../../../lib/subscription/useSuperwall';

const { height } = Dimensions.get('window');

// Google icon SVG
const GOOGLE_ICON_SVG = `<svg width="18" height="18" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/><path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/></g></svg>`;

interface ReturningUserLoginProps {
  onAuthSuccess?: () => void;
}

// ReturningUserLogin - For users who already have an account
// Does NOT sync onboarding data (preserves existing user data)
// Verifies subscription status before allowing access
export const ReturningUserLogin: React.FC<ReturningUserLoginProps> = ({ onAuthSuccess }) => {
  const { goToPhase } = useOnboarding();
  const { signInWithGoogle, signInWithApple } = useAuth();
  const { refresh: refreshSuperwall, subscriptionStatus } = useAppSuperwall();
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [isDevLoading, setIsDevLoading] = useState(false);
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(false);
  const hasHandledAuthRef = React.useRef(false);

  // Store latest subscription status in ref for access in callbacks
  const subscriptionStatusRef = React.useRef(subscriptionStatus);
  React.useEffect(() => {
    subscriptionStatusRef.current = subscriptionStatus;
  }, [subscriptionStatus]);

  // Check if any login method is loading
  const isAnyLoading = isGoogleLoading || isAppleLoading || isDevLoading || isCheckingSubscription;

  // Check if Apple Sign In is available
  React.useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setIsAppleAvailable);
    }
  }, []);

  // Listen for auth state changes - verify subscription before allowing access
  React.useEffect(() => {
    console.log('[53-ReturningUserLogin] Setting up auth state listener');
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[53-ReturningUserLogin] Auth state changed:', event, 'hasSession:', !!session, 'hasHandled:', hasHandledAuthRef.current);

      if (event === 'SIGNED_IN' && session && !hasHandledAuthRef.current) {
        console.log('[53-ReturningUserLogin] User signed in - checking subscription status');
        hasHandledAuthRef.current = true;
        setIsCheckingSubscription(true);

        try {
          // Refresh Superwall to get latest subscription status
          await refreshSuperwall();

          // Poll for subscription status update (max 3 seconds)
          let hasActiveSubscription = false;
          for (let i = 0; i < 6; i++) {
            await new Promise(resolve => setTimeout(resolve, 500));
            const currentStatus = subscriptionStatusRef.current;
            console.log('[53-ReturningUserLogin] Subscription status check', i + 1, ':', currentStatus);

            if (currentStatus?.status === 'ACTIVE') {
              hasActiveSubscription = true;
              break;
            }
            // If status is definitively not active (not just loading), we can stop early
            if (currentStatus?.status && currentStatus.status !== 'UNKNOWN') {
              break;
            }
          }

          if (hasActiveSubscription) {
            // User has valid subscription - proceed to app
            console.log('[53-ReturningUserLogin] User has active subscription - proceeding');
            setIsGoogleLoading(false);
            setIsAppleLoading(false);
            setIsCheckingSubscription(false);
            onAuthSuccess?.();
            await goToPhase('COMPLETE');
          } else {
            // No active subscription - sign out and redirect to onboarding
            console.log('[53-ReturningUserLogin] No active subscription - signing out');
            await supabase.auth.signOut();
            setIsGoogleLoading(false);
            setIsAppleLoading(false);
            setIsCheckingSubscription(false);
            hasHandledAuthRef.current = false;

            Alert.alert(
              'No Active Subscription',
              'It looks like you don\'t have an active subscription. Please complete the onboarding to get started.',
              [
                {
                  text: 'OK',
                  onPress: () => goToPhase('01-Welcome'),
                },
              ]
            );
          }
        } catch (error) {
          console.error('[53-ReturningUserLogin] Error checking subscription:', error);
          // On error, sign out and let user try again
          await supabase.auth.signOut();
          setIsGoogleLoading(false);
          setIsAppleLoading(false);
          setIsCheckingSubscription(false);
          hasHandledAuthRef.current = false;

          Alert.alert(
            'Error',
            'Failed to verify your subscription. Please try again.',
            [
              {
                text: 'OK',
                onPress: () => goToPhase('01-Welcome'),
              },
            ]
          );
        }
      }
    });

    return () => {
      console.log('[53-ReturningUserLogin] Cleaning up auth state listener');
      subscription.unsubscribe();
    };
  }, [onAuthSuccess, goToPhase, refreshSuperwall]);

  const handleGoogleSignIn = async () => {
    if (isAnyLoading) return;

    try {
      console.log('[53-ReturningUserLogin] Google sign-in button pressed');
      setIsGoogleLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      await signInWithGoogle();
      console.log('[53-ReturningUserLogin] signInWithGoogle returned (OAuth URL opened)');
    } catch (error: any) {
      console.error('[53-ReturningUserLogin] Google sign-in failed:', error);
      setIsGoogleLoading(false);
      Alert.alert('Sign In Failed', error.message || 'Failed to sign in with Google');
    }
  };

  const handleAppleSignIn = async () => {
    if (isAnyLoading) return;

    try {
      setIsAppleLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      await signInWithApple();
    } catch (error: any) {
      console.error('[53-ReturningUserLogin] Apple sign-in failed:', error);
      setIsAppleLoading(false);
      if (error.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign In Failed', error.message || 'Failed to sign in with Apple');
      }
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    goToPhase('01-Welcome');
  };

  const handleStartFresh = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Go back to Welcome so user can start fresh
    goToPhase('01-Welcome');
  };

  const handleDevSkip = async () => {
    if (isAnyLoading) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    console.log('[53-ReturningUserLogin] DEV: Logging in with test account');
    setIsDevLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: 'test@test.com',
        password: 'testtest',
      });
      if (error) {
        console.error('[53-ReturningUserLogin] DEV login failed:', error.message);
        Alert.alert('DEV Login Failed', error.message);
        setIsDevLoading(false);
        return;
      }
      // DEV mode: Skip subscription check and go directly to app
      console.log('[53-ReturningUserLogin] DEV: Skipping subscription check');
      hasHandledAuthRef.current = true; // Prevent auth listener from also handling
      onAuthSuccess?.();
      await goToPhase('COMPLETE');
    } catch (err) {
      console.error('[53-ReturningUserLogin] DEV login error:', err);
      setIsDevLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Back button */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.backButton}>
        <TouchableOpacity onPress={handleBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="arrow-back" size={28} color={brandColors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Centered mascot with speech bubble */}
      <View style={styles.speechContainer}>
        <Animated.View entering={FadeIn.duration(300)} style={styles.speechBubbleWrapper}>
          <SpeechBubble
            text={isCheckingSubscription
              ? "Verifying your subscription..."
              : "Welcome back! Sign in to continue your smoke-free journey."}
            animate={false}
            position="above"
          />
        </Animated.View>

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
          {/* DEV ONLY: Skip login button */}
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

          {/* Sign in with Google */}
          <Animated.View entering={FadeInDown.delay(__DEV__ ? 600 : 500).duration(600)}>
            <TouchableOpacity
              style={[styles.googleButton, isAnyLoading && styles.buttonDisabled]}
              onPress={handleGoogleSignIn}
              activeOpacity={0.8}
              disabled={isAnyLoading}
            >
              {isGoogleLoading || isCheckingSubscription ? (
                <>
                  <ActivityIndicator color={brandColors.text} size="small" style={styles.loadingIndicator} />
                  <Text style={styles.googleButtonText}>{isCheckingSubscription ? 'Verifying...' : 'Signing in...'}</Text>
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

          {/* Sign in with Apple */}
          {isAppleAvailable && (
            <Animated.View entering={FadeInDown.delay(__DEV__ ? 700 : 600).duration(600)}>
              <TouchableOpacity
                style={[styles.appleButton, isAnyLoading && styles.buttonDisabled]}
                onPress={handleAppleSignIn}
                activeOpacity={0.8}
                disabled={isAnyLoading}
              >
                {isAppleLoading || isCheckingSubscription ? (
                  <>
                    <ActivityIndicator color="white" size="small" style={styles.loadingIndicator} />
                    <Text style={styles.appleButtonText}>{isCheckingSubscription ? 'Verifying...' : 'Signing in...'}</Text>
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

          {/* Start Fresh option */}
          <Animated.View entering={FadeInDown.delay(__DEV__ ? 800 : 700).duration(600)}>
            <TouchableOpacity
              style={styles.startFreshButton}
              onPress={handleStartFresh}
              activeOpacity={0.8}
              disabled={isAnyLoading}
            >
              <Text style={styles.startFreshButtonText}>Start Fresh Instead</Text>
            </TouchableOpacity>
          </Animated.View>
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
  backButton: {
    position: 'absolute',
    top: theme.spacing.md,
    left: theme.spacing.lg,
    zIndex: 10,
  },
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
  startFreshButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startFreshButtonText: {
    color: brandColors.textSecondary,
    fontSize: 16,
    fontWeight: '500',
    fontFamily: theme.typography.fontFamilyMedium,
    textDecorationLine: 'underline',
  },
});

export default ReturningUserLogin;
