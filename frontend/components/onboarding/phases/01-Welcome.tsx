import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { brandColors, theme } from '../../../constants/theme';


// Toggle between simple (current) and branded (B1-style) views
const USE_BRANDED_VIEW = true;

// Welcome screen - special layout without LesslyPhaseTemplate
// Has app title + two buttons (Get Started / I Already Have an Account)
export const Welcome: React.FC = () => {
  const { nextPhase, goToPhase } = useOnboarding();
  const insets = useSafeAreaInsets();

  const handleGetStarted = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    nextPhase();
  };

  const handleLogin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    goToPhase('53-ReturningUserLogin');
  };

  // Branded view - similar to B1-OptionalSignIn with full-screen background
  if (USE_BRANDED_VIEW) {
    return (
      <>
        {/* Background image with gradient overlay */}
        <Animated.View
          entering={FadeIn.duration(1200)}
          style={styles.fullscreenBackground}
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

        <View style={[styles.brandedContainer, { paddingTop: insets.top }]}>
          {/* Logo at top */}
          <Animated.View
            entering={FadeIn.delay(400).duration(600)}
            style={styles.brandedLogoContainer}
          >
            <Text style={styles.brandedLogoText}>SMOKELESS</Text>
          </Animated.View>

          {/* Content at bottom */}
          <View style={[styles.brandedContent, { paddingBottom: insets.bottom }]}>
            {/* Tagline */}
            <Animated.View
              entering={FadeIn.delay(800).duration(800)}
              style={styles.taglineContainer}
            >
              <Text style={styles.tagline}>
                A Science-Backed{'\n'}Journey to Quit{'\n'}Smoking For Good
              </Text>
            </Animated.View>

            {/* Buttons */}
            <Animated.View
              entering={FadeInDown.delay(1200).duration(600)}
              style={styles.brandedButtonContainer}
            >
              <TouchableOpacity
                style={styles.brandedPrimaryButton}
                onPress={handleGetStarted}
                activeOpacity={0.97}
              >
                <Text style={styles.brandedPrimaryButtonText}>Get Started</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.brandedSecondaryButton}
                onPress={handleLogin}
                activeOpacity={0.97}
              >
                <Text style={styles.brandedSecondaryButtonText}>I Already Have an Account</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </>
    );
  }

  // Simple view - original design
  return (
    <View style={styles.container}>
      {/* Top spacer */}
      <View style={styles.spacer} />

      {/* Main content - vertically centered */}
      <View style={styles.mainContent}>
{/*        
        <Animated.View
          entering={FadeIn.delay(200).duration(600)}
          style={styles.logoContainer}
        >
          <Image
            source={require('../../../assets/images/lessly/eating.png')}
            style={styles.logo}
            contentFit="contain"
          />
        </Animated.View> */}

        {/* Title */}
        <Animated.View entering={FadeInDown.delay(400).duration(600)}>
          <Text style={styles.title} numberOfLines={1}>Smokeless</Text>
          <Text style={styles.subtitle}>#1 Quit Smoking App</Text>
        </Animated.View>
      </View>

      {/* Bottom spacer */}
      <View style={styles.spacer} />

      {/* Buttons */}
      <Animated.View
        entering={FadeInDown.delay(600).duration(600)}
        style={styles.buttonContainer}
      >
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleGetStarted}
          activeOpacity={0.97}
        >
          <Text style={styles.primaryButtonText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleLogin}
          activeOpacity={0.97}
        >
          <Text style={styles.secondaryButtonText}>I Already Have an Account</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Simple view styles
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  mainContent: {
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: theme.spacing.lg,
  },
  logo: {
    width: 160,
    height: 160,
    borderRadius: 28,
  },
  title: {
    fontSize: 42,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.fontSizeLG,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
    textAlign: 'center',
  },
  spacer: {
    flex: 1,
  },
  buttonContainer: {
    width: '100%',
    gap: theme.spacing.md,
  },
  primaryButton: {
    ...theme.buttons.primary,
    alignItems: 'center',
  },
  primaryButtonText: {
    ...theme.buttons.primaryText,
  },
  secondaryButton: {
    ...theme.buttons.secondary,
    alignItems: 'center',
  },
  secondaryButtonText: {
    ...theme.buttons.secondaryText,
  },

  // Branded view styles
  fullscreenBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  brandedContainer: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
  },
  brandedLogoContainer: {
    marginTop: theme.spacing.lg,
    alignItems: 'center',
  },
  brandedLogoText: {
    fontSize: 38,
    fontFamily: theme.typography.fontFamilyBold,
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  brandedContent: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  taglineContainer: {
    marginBottom: theme.spacing.xl * 1.2,
  },
  tagline: {
    fontSize: 36,
    fontFamily: theme.typography.fontFamilyBold,
    color: '#FFFFFF',
    alignSelf: 'center',
    textAlign: 'center',
    lineHeight: 44,
  },
  brandedButtonContainer: {
    gap: theme.spacing.md,
  },
  brandedPrimaryButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    shadowColor: 'rgba(255,255,255,0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  brandedPrimaryButtonText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    lineHeight: 20,
  },
  brandedSecondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
  },
  brandedSecondaryButtonText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyBold,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 1,
    lineHeight: 20,
  },
});

export default Welcome;
