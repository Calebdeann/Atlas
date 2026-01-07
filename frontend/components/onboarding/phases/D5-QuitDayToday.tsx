import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HOLD_DURATION = 1800; // 2 seconds to complete
const MAX_CIRCLE_SIZE = Math.max(SCREEN_WIDTH, SCREEN_HEIGHT) * 1.58;

interface D5QuitDayTodayProps {
  onLocked?: () => void;
}

export const D5QuitDayToday: React.FC<D5QuitDayTodayProps> = ({ onLocked }) => {
  const { updateData } = useOnboarding();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const [isLocked, setIsLocked] = useState(false);
  const [showInstruction, setShowInstruction] = useState(true);
  const [showReunionImage, setShowReunionImage] = useState(false);
  const progress = useSharedValue(0);
  const circleScale = useSharedValue(0);
  const fingerScale = useSharedValue(1);
  const instructionOpacity = useSharedValue(1);
  const isCompleted = useSharedValue(false);
  const overlayOpacity = useSharedValue(0); // For white overlay during hold

  const hapticIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startHaptics = () => {
    // Initial strong impact
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Accelerating haptic pulses - starts slow, gets faster toward the end
    let elapsed = 0;
    const tick = () => {
      if (!hapticIntervalRef.current) return;

      elapsed += 100;
      const progress = Math.min(elapsed / HOLD_DURATION, 1);

      // Interval decreases from 250ms to 80ms as progress increases
      const interval = Math.max(80, 250 - (progress * 170));

      // Intensity increases with progress
      if (progress > 0.7) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else if (progress > 0.4) {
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

  const handlePressIn = () => {
    if (isLocked) return;

    startHaptics();

    // Hide instruction
    if (showInstruction) {
      instructionOpacity.value = withTiming(0, { duration: 200 });
      setTimeout(() => setShowInstruction(false), 200);
    }

    // Start polling for completion
    completionCheckRef.current = setInterval(() => {
      if (isCompleted.value) {
        if (completionCheckRef.current) {
          clearInterval(completionCheckRef.current);
          completionCheckRef.current = null;
        }
        setIsLocked(true);
        stopHaptics();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        // Trigger image and theme transition at the same time
        setShowReunionImage(true);
        onLocked?.();

        // Save quit date as ISO string
        updateData({ quitDate: new Date().toISOString() });
      }
    }, 50);

    // Animate progress and circle growth
    progress.value = withTiming(1, {
      duration: HOLD_DURATION,
      easing: Easing.linear,
    });

    // Animate white overlay opacity from 0 to 0.5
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

    // Pulse the fingerprint
    fingerScale.value = withSpring(1.1, {
      damping: 10,
      stiffness: 100,
    });
  };

  const handlePressOut = () => {
    if (isLocked) return;

    cleanupTimers();

    // Check if animation completed
    if (isCompleted.value) {
      setIsLocked(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Trigger image and theme transition at the same time
      setShowReunionImage(true);
      onLocked?.();

      // Save quit date as ISO string
      updateData({ quitDate: new Date().toISOString() });
    } else {
      // Reset if not completed
      // Failure haptic
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      progress.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });
      circleScale.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });
      overlayOpacity.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });
      fingerScale.value = withSpring(1);
      isCompleted.value = false;

      // Show instruction again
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

  // Use animated interpolation to transition colors - starts with dark theme
  const currentTheme = showReunionImage ? theme.sectionC : theme.sectionA;
  const currentGradient = showReunionImage ? theme.sectionC.backgroundGradient : theme.sectionA.backgroundGradient;

  return (
    <PhaseTemplate
        images={[
          showReunionImage
            ? require('../../../assets/images/onboarding/A1.png')
            : require('../../../assets/images/onboarding/A1.1.png'),
        ]}
        imageDescription="Family without father transitioning to show him returning"
        gradientColors={currentGradient}
        textColor={currentTheme.text}
        textSecondaryColor={currentTheme.textSecondary}
        title="Your quit day is today"
        titleFontSize={29}
        titleMarginBottom={8}
        subtitle="This moment marks your first day of freedom."
        textAlign="center"
        imageSize="large"
        topPadding={20}
        scrollable={false}
        continueButtonAppearDelay={isLocked ? 0 : 999999}
        delayFooterButton={true}
        imageFadeDuration={1000}
        headerDelayBeforeImage={0}
        titleAppearDelay={500}
        subtitleAppearDelay={700}
      >
      {/* Simple date display - only show after commitment */}
      {showReunionImage && (
        <Animated.View
          entering={FadeInDown.delay(800).duration(500)}
          style={[styles.dateSection, styles.dateSectionLight]}
        >
          <Text style={[styles.dateLabel, { color: currentTheme.textSecondary }]}>
            {today.toUpperCase()}
          </Text>
          <Text style={[styles.messageText, { color: currentTheme.text }]}>
            From this minute forward, you are a non-smoker.
          </Text>
        </Animated.View>
      )}

      {!isLocked && (
        <Animated.View entering={FadeInDown.delay(1300).duration(600)} style={styles.lockContainer}>
          {/* Expanding circle background */}
          <Animated.View style={[styles.expandingCircle, circleStyle, { backgroundColor: currentTheme.text }]} />

          {/* Fingerprint button */}
          <Pressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={styles.fingerprintButton}
          >
            <Animated.View style={fingerContainerStyle}>
              <View style={[styles.fingerprintCircle, showReunionImage ? styles.fingerprintCircleLight : styles.fingerprintCircleDark]}>
                <Ionicons name="finger-print" size={42} color={"#ffffff99"} />
              </View>
            </Animated.View>
          </Pressable>

          {/* Instruction text */}
          {showInstruction && (
            <Animated.View style={[styles.instructionContainer, instructionStyle]}>
              <Text style={[styles.instructionText, { color: currentTheme.textSecondary }]}>
                Hold to commit
              </Text>
            </Animated.View>
          )}
        </Animated.View>
      )}
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  dateSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
  },
  dateSectionLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dateSectionDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  dateLabel: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamilySemiBold,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: theme.spacing.sm,
    opacity: 0.6,
  },
  messageText: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilyRegular,
    textAlign: 'center',
    lineHeight: 24,
  },
  lockContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing['2xl'],
    position: 'relative',
    height: 180,
  },
  expandingCircle: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    zIndex: 0,
  },
  fingerprintButton: {
    zIndex: 10,
  },
  fingerprintCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  fingerprintCircleLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  fingerprintCircleDark: {
    backgroundColor: '#2A2A2D',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  instructionContainer: {
    position: 'absolute',
    bottom: 30,
    zIndex: 5,
  },
  instructionText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    textAlign: 'center',
    opacity: 0.8,
  },
});
