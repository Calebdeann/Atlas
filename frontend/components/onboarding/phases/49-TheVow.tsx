import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  FadeIn,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { brandColors, theme } from '../../../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HOLD_DURATION = 1800; // 1.8 seconds to complete
const MAX_CIRCLE_SIZE = Math.max(SCREEN_WIDTH, SCREEN_HEIGHT) * 1.65;

// The Vow - Hold to confirm commitment
export const TheVow: React.FC = () => {
  const { onboardingData, setTypingComplete, nextPhase } = useOnboarding();
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [showInstruction, setShowInstruction] = useState(true);

  const progress = useSharedValue(0);
  const circleScale = useSharedValue(0);
  const fingerScale = useSharedValue(1);
  const instructionOpacity = useSharedValue(1);
  const isCompleted = useSharedValue(false);
  const overlayOpacity = useSharedValue(0);
  const expandScale = useSharedValue(0);

  const hapticIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const substance = onboardingData.quitType || 'smoking';

  useEffect(() => {
    // Disable the continue button - we use custom interaction
    setTypingComplete(false);
  }, [setTypingComplete]);

  const startHaptics = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    let elapsed = 0;
    const tick = () => {
      if (!hapticIntervalRef.current) return;

      elapsed += 100;
      const prog = Math.min(elapsed / HOLD_DURATION, 1);
      const interval = Math.max(80, 250 - (prog * 170));

      if (prog > 0.7) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else if (prog > 0.4) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      hapticIntervalRef.current = setTimeout(tick, interval);
    };

    hapticIntervalRef.current = setTimeout(tick, 200);
  };

  const stopHaptics = () => {
    if (hapticIntervalRef.current) {
      clearTimeout(hapticIntervalRef.current);
      hapticIntervalRef.current = null;
    }
  };

  const cleanupTimers = () => {
    stopHaptics();
    if (completionCheckRef.current) {
      clearInterval(completionCheckRef.current);
      completionCheckRef.current = null;
    }
  };

  const handleConfirm = () => {
    setIsConfirmed(true);
    expandScale.value = withSpring(1, {
      damping: 15,
      stiffness: 80,
    });

    setTimeout(() => {
      nextPhase();
    }, 1500);
  };

  const handlePressIn = () => {
    if (isConfirmed) return;

    startHaptics();

    if (showInstruction) {
      instructionOpacity.value = withTiming(0, { duration: 200 });
      setTimeout(() => setShowInstruction(false), 200);
    }

    completionCheckRef.current = setInterval(() => {
      if (isCompleted.value) {
        if (completionCheckRef.current) {
          clearInterval(completionCheckRef.current);
          completionCheckRef.current = null;
        }
        stopHaptics();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        handleConfirm();
      }
    }, 50);

    progress.value = withTiming(1, {
      duration: HOLD_DURATION,
      easing: Easing.linear,
    });

    overlayOpacity.value = withTiming(0.3, {
      duration: HOLD_DURATION,
      easing: Easing.linear,
    });

    circleScale.value = withTiming(
      1,
      {
        duration: HOLD_DURATION,
        easing: Easing.out(Easing.ease),
      },
      (finished) => {
        if (finished) {
          isCompleted.value = true;
        }
      }
    );

    fingerScale.value = withSpring(1.1, {
      damping: 10,
      stiffness: 100,
    });
  };

  const handlePressOut = () => {
    if (isConfirmed) return;

    cleanupTimers();

    if (isCompleted.value) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      handleConfirm();
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      progress.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });
      circleScale.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });
      overlayOpacity.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });
      fingerScale.value = withSpring(1);
      isCompleted.value = false;

      setTimeout(() => {
        setShowInstruction(true);
        instructionOpacity.value = withTiming(1, { duration: 300 });
      }, 300);
    }
  };

  const circleStyle = useAnimatedStyle(() => {
    const scale = circleScale.value * (MAX_CIRCLE_SIZE / 80);
    return {
      transform: [{ scale }],
      opacity: overlayOpacity.value,
    };
  });

  const fingerContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fingerScale.value }],
  }));

  const instructionStyle = useAnimatedStyle(() => ({
    opacity: instructionOpacity.value,
  }));

  const expandStyle = useAnimatedStyle(() => ({
    transform: [{ scale: expandScale.value * 20 }],
    opacity: expandScale.value,
  }));

  if (isConfirmed) {
    return (
      <View style={styles.container}>
        <Animated.View style={[styles.expandCircle, expandStyle]} />
        <Animated.View
          entering={FadeIn.delay(500).duration(500)}
          style={styles.confirmedContent}
        >
          <Text style={styles.confirmedIcon}>✓</Text>
          <Text style={styles.confirmedText}>Vow Confirmed</Text>
          <Text style={styles.confirmedSub}>
            Your journey begins now.
          </Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Lessly mascot */}
      <Animated.View entering={FadeIn.delay(100).duration(500)} style={styles.mascotContainer}>
        <Image
          source={require('../../../assets/images/lessly/proud.png')}
          style={styles.mascot}
          contentFit="contain"
        />
      </Animated.View>

      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Text style={styles.title}>Make Your Vow</Text>
      </Animated.View>

      {/* Vow statement */}
      <Animated.View
        entering={FadeInUp.delay(200).duration(500)}
        style={styles.vowCard}
      >
        <Text style={styles.vowText}>
          "I vow to quit {substance}.{'\n'}
          No excuses, no giving up."
        </Text>
      </Animated.View>

      {/* Fingerprint hold area */}
      <Animated.View
        entering={FadeInUp.delay(400).duration(500)}
        style={styles.holdArea}
      >
        {/* Button wrapper - keeps circle centered on button */}
        <View style={styles.buttonWrapper}>
          {/* Expanding circle background */}
          <Animated.View style={[styles.expandingCircle, circleStyle]} />

          {/* Fingerprint button */}
          <Pressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={styles.fingerprintButton}
          >
            <Animated.View style={fingerContainerStyle}>
              <View style={styles.fingerprintCircle}>
                <Ionicons name="finger-print" size={38} color={brandColors.white} />
              </View>
            </Animated.View>
          </Pressable>
        </View>

        {/* Instruction text */}
        {showInstruction && (
          <Animated.View style={[styles.instructionContainer, instructionStyle]}>
            <Text style={styles.holdInstructions}>
              Hold to confirm your commitment
            </Text>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
  },
  mascotContainer: {
    marginBottom: theme.spacing.md,
  },
  mascot: {
    width: 120,
    height: 120,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: brandColors.text,
    textAlign: 'center',
    fontFamily: theme.typography.fontFamilyBold,
  },
  vowCard: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    width: '100%',
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderWidth: 3,
    borderColor: brandColors.border,
  },
  quoteIconContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  vowText: {
    fontSize: 20,
    color: brandColors.text,
    textAlign: 'center',
    lineHeight: 32,
    fontStyle: 'italic',
    fontWeight: '500',
    fontFamily: theme.typography.fontFamilyMedium,
  },
  holdArea: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 100,
  },
  buttonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  holdInstructions: {
    fontSize: 15,
    color: brandColors.textSecondary,
    textAlign: 'center',
    fontFamily: theme.typography.fontFamilyMedium,
  },
  expandingCircle: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: brandColors.primary,
    zIndex: 0,
  },
  fingerprintButton: {
    zIndex: 10,
  },
  fingerprintCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: brandColors.secondary,
    borderWidth: 3,
    borderColor: '#6BA015',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6BA015',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  instructionContainer: {
    position: 'absolute',
    bottom: 30,
    zIndex: 5,
  },
  // Confirmed state
  expandCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: brandColors.secondary,
    top: SCREEN_HEIGHT / 2 - 50,
    left: SCREEN_WIDTH / 2 - 50,
  },
  confirmedContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmedIcon: {
    fontSize: 80,
    color: brandColors.secondary,
    marginBottom: theme.spacing.lg,
  },
  confirmedText: {
    fontSize: 32,
    fontWeight: '700',
    color: brandColors.text,
    marginBottom: theme.spacing.sm,
  },
  confirmedSub: {
    fontSize: 18,
    color: brandColors.textSecondary,
  },
});

export default TheVow;
