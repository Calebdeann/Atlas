import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert, ActivityIndicator } from 'react-native';
import Animated, { FadeIn, useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { theme, fontAssets } from '../../../constants/theme';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';

// Google icon SVG
const GOOGLE_ICON_SVG = `<svg width="18" height="18" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/><path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/></g></svg>`;

const FADE_OUT_DURATION = 800;
const DELAY_BEFORE_NAVIGATE = 1000;

export const B1OptionalSignIn: React.FC = () => {
  const { nextPhase, updateData } = useOnboarding();
  const { signInWithApple, signInWithGoogle } = useAuth();
  const insets = useSafeAreaInsets();
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Load brand fonts from theme
  const [fontsLoaded] = useFonts(fontAssets);

  const isAnyLoading = isAppleLoading || isGoogleLoading;

  // Animated opacity for fade-out transition
  const opacity = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const delayedNavigate = useCallback(() => {
    setTimeout(() => {
      nextPhase();
    }, DELAY_BEFORE_NAVIGATE);
  }, [nextPhase]);

  const fadeOutAndNavigate = useCallback(() => {
    setIsExiting(true);
    opacity.value = withTiming(0, { duration: FADE_OUT_DURATION }, () => {
      runOnJS(delayedNavigate)();
    });
  }, [delayedNavigate, opacity]);

  React.useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setIsAppleAvailable);
    }
  }, []);

  const handleAppleSignIn = async () => {
    if (isAnyLoading || isExiting) return;

    try {
      setIsAppleLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      await signInWithApple();
      await updateData({ hasSignedInEarly: true });
      fadeOutAndNavigate();
    } catch (error: any) {
      console.error('Apple sign-in failed:', error);
      setIsAppleLoading(false);
      if (error.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign In Failed', error.message || 'Failed to sign in with Apple');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    if (isAnyLoading || isExiting) return;

    try {
      setIsGoogleLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      await signInWithGoogle();
      await updateData({ hasSignedInEarly: true });
      fadeOutAndNavigate();
    } catch (error: any) {
      console.error('Google sign-in failed:', error);
      setIsGoogleLoading(false);
      Alert.alert('Sign In Failed', error.message || 'Failed to sign in with Google');
    }
  };

  const handleOpenTerms = async () => {
    try {
      await WebBrowser.openBrowserAsync('https://smokelesstermsandconditions.carrd.co/');
    } catch (error) {
      Alert.alert('Error', 'Could not open terms and conditions');
    }
  };

  const handleOpenPrivacyPolicy = async () => {
    try {
      await WebBrowser.openBrowserAsync('https://smokelessprivacypolicy.carrd.co/');
    } catch (error) {
      Alert.alert('Error', 'Could not open privacy policy');
    }
  };

  const handleDevSignIn = async () => {
    if (isAnyLoading || isExiting) return;

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: 'test@test.com',
        password: 'testtest',
      });

      if (error) throw error;

      await updateData({ hasSignedInEarly: true });
      fadeOutAndNavigate();
    } catch (error: any) {
      console.error('Dev sign-in failed:', error);
      Alert.alert('Dev Sign In Failed', error.message);
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <>
      {/* Background image - fades with content, delayed for smooth transition from A3 */}
      <Animated.View
        entering={FadeIn.delay(1000).duration(1200)}
        style={[styles.fullscreenBackground, animatedStyle]}
      >
        <Image
          source={require('../../../assets/images/onboarding/welcome9.png')}
          style={styles.fullscreenBackground}
          contentFit="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0.65)']}
          locations={[0, 0.6, 0.85, 1]}
          style={styles.fullscreenBackground}
        />
      </Animated.View>

      <Animated.View style={[styles.container, { paddingTop: insets.top }, animatedStyle]}>
        {/* Logo at top */}
        <Animated.View
          entering={FadeIn.delay(1400).duration(600)}
          style={styles.logoContainer}
        >
          <Text style={styles.logoText}>SMOKELESS</Text>
        </Animated.View>

      {/* Content at bottom */}
      <View style={[styles.content, { paddingBottom: insets.bottom }]}>
        {/* Tagline */}
        <Animated.View
          entering={FadeIn.delay(2200).duration(800)}
          style={styles.taglineContainer}
        >
          <Text style={styles.tagline}>
            A Science-Backed{'\n'}Journey to Quit{'\n'}Smoking For Good
          </Text>
        </Animated.View>

        {/* Bottom Section - Auth Buttons */}
        <View style={styles.bottomSection}>
          {/* Apple Sign In */}
          {isAppleAvailable && (
            <Animated.View entering={FadeIn.delay(3200).duration(1000)}>
              <TouchableOpacity
                style={[styles.appleButton, isAnyLoading && styles.buttonDisabled]}
                onPress={handleAppleSignIn}
                activeOpacity={0.9}
                disabled={isAnyLoading}
              >
                {isAppleLoading ? (
                  <ActivityIndicator color="#000" size="small" />
                ) : (
                  <>
                    <Ionicons name="logo-apple" size={18} color="#000" style={styles.buttonIcon} />
                    <Text style={styles.appleButtonText}>Continue with Apple</Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Google Sign In */}
          {/* <Animated.View entering={FadeInUp.delay(500).duration(600)}>
            <TouchableOpacity
              style={[styles.googleButton, isAnyLoading && styles.buttonDisabled]}
              onPress={handleGoogleSignIn}
              activeOpacity={0.9}
              disabled={isAnyLoading}
            >
              {isGoogleLoading ? (
                <ActivityIndicator color="#1A2332" size="small" />
              ) : (
                <>
                  <View style={styles.buttonIcon}>
                    <SvgXml xml={GOOGLE_ICON_SVG} width={18} height={18} />
                  </View>
                  <Text style={styles.googleButtonText}>Continue with Google</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View> */}

          {/* Terms */}
          <Animated.View entering={FadeIn.delay(3200).duration(1000)}>
            <Text style={styles.termsText}>
              By continuing you confirm that you've read and accepted our{' '}
              <Text style={styles.termsLink} onPress={handleOpenTerms}>Terms</Text> and{' '}
              <Text style={styles.termsLink} onPress={handleOpenPrivacyPolicy}>Privacy Policy</Text>
              {__DEV__ && <Text style={styles.termsLink} onPress={handleDevSignIn}> · Dev Login</Text>}
            </Text>
          </Animated.View>
        </View>
      </View>
    </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  fullscreenBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
  },
  logoContainer: {
    marginTop: theme.spacing.lg,
    alignItems: 'center',
  },
  logoText: {
    fontSize: 38,
    fontFamily: theme.typography.brandFontBold,
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  taglineContainer: {
    marginBottom: theme.spacing.xl * 1.2,
  },
  tagline: {
    fontSize: 40,
    fontFamily: theme.typography.fontFamilyBold,
    color: '#FFFFFF',
    lineHeight: 48,
  },
  tagline2: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 45,
    letterSpacing: -0.5,
  },
  bottomSection: {
    gap: theme.spacing.sm,
  },
  appleButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    borderRadius: 1000,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
    justifyContent: 'center',
    height: 52,
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
  },
  buttonIcon: {
    marginRight: 10,
  },
  appleButtonText: {
    color: '#1A2332',
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    fontWeight: theme.typography.fontWeightSemibold,
  },
  googleButtonText: {
    color: '#1A2332',
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
  },
  termsText: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamilyRegular,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    fontFamily: theme.typography.fontFamilyBold,
    fontWeight: theme.typography.fontWeightBold,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
