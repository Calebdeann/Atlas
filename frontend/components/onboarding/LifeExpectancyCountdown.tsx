import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';

interface LifeExpectancyCountdownProps {
  cigarettesPerDay: number;
  baselineLifeExpectancy?: number;
  onComplete?: () => void;
  minimalist?: boolean; // Hide all UI elements except the number
}

export const LifeExpectancyCountdown: React.FC<LifeExpectancyCountdownProps> = ({
  cigarettesPerDay,
  baselineLifeExpectancy = 80,
  onComplete,
  minimalist = false,
}) => {
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [displayedAge, setDisplayedAge] = useState(baselineLifeExpectancy);

  // Calculate years lost based on cigarette consumption
  const calculateYearsLost = (cigarettes: number): number => {
    const baseYearsAt5 = 6;
    const baseYearsAt40 = 22;
    const slope = (baseYearsAt40 - baseYearsAt5) / (40 - 5);
    const yearsLost = baseYearsAt5 + (cigarettes - 5) * slope;
    return Math.max(yearsLost, 0);
  };

  const yearsLost = calculateYearsLost(cigarettesPerDay);
  const projectedAge = Math.max(baselineLifeExpectancy - yearsLost, 0);

  // Animated values
  const countdownProgress = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const numberOpacity = useSharedValue(0);

  // Animate countdown on mount
  useEffect(() => {
    const countdownDuration = 1500;
    const steps = 30;
    const stepDuration = countdownDuration / steps;

    // Fade in number immediately
    numberOpacity.value = withTiming(1, { duration: 300 });

    // Start glow
    glowOpacity.value = withTiming(0.8, { duration: 300 });

    // Animate countdown progress
    countdownProgress.value = withTiming(1, {
      duration: countdownDuration,
      easing: Easing.out(Easing.cubic),
    });

    // Step through age numbers
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const currentAge = Math.round(
        baselineLifeExpectancy - (baselineLifeExpectancy - projectedAge) * progress
      );
      setDisplayedAge(currentAge);

      if (currentStep >= steps) {
        clearInterval(interval);
      }
    }, stepDuration);

    // After countdown, trigger pulse and haptic
    const completionTimer = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Fade out glow
      glowOpacity.value = withTiming(0.2, { duration: 500 });

      // Pulse animation (heartbeat slowing down)
      pulseScale.value = withSequence(
        withTiming(1.08, { duration: 400, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 400, easing: Easing.in(Easing.ease) }),
        withDelay(
          200,
          withSequence(
            withTiming(1.04, { duration: 300 }),
            withTiming(1, { duration: 300 })
          )
        )
      );

      // Trigger completion callback after 2s
      inactivityTimerRef.current = setTimeout(() => {
        onComplete?.();
      }, 2000);
    }, countdownDuration);

    return () => {
      clearInterval(interval);
      clearTimeout(completionTimer);
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, [projectedAge, baselineLifeExpectancy]);

  // Animated styles
  const ringStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      countdownProgress.value,
      [0, 1],
      [1, 0.92],
      Extrapolate.CLAMP
    );

    const borderColor = interpolate(
      countdownProgress.value,
      [0, 1],
      [0, 1],
      Extrapolate.CLAMP
    );

    return {
      transform: [{ scale: scale * pulseScale.value }],
      borderColor: `rgba(239, 68, 68, ${0.3 + borderColor * 0.3})`,
    };
  });

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const numberStyle = useAnimatedStyle(() => ({
    opacity: numberOpacity.value,
    transform: [{ scale: pulseScale.value }],
  }));

  if (minimalist) {
    return (
      <View style={styles.minimalistContainer}>
        <Animated.View style={numberStyle}>
          <Text style={styles.minimalistNumber}>{displayedAge}</Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Radial gradient background */}
      <LinearGradient
        colors={['rgba(0, 0, 0, 0)', 'rgba(20, 20, 30, 0.4)']}
        style={styles.radialGradient}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Animated circular container with glow */}
      <View style={styles.dialContainer}>
        {/* Animated glow layer */}
        <Animated.View style={[styles.glowOuter, glowStyle]} />

        <View style={styles.circleOuter}>
          <Animated.View style={[styles.circleInner, ringStyle]}>
            <Animated.View style={[styles.centerContent, numberStyle]}>
              <Text style={styles.ageSymbol}>~</Text>
              <Text style={styles.ageNumber}>{displayedAge}</Text>
            </Animated.View>
          </Animated.View>
        </View>
      </View>

      {/* Label */}
      <Text style={styles.label}>expected age at current pace</Text>

      {/* Subline */}
      <Text style={styles.subline}>
        ≈{yearsLost.toFixed(1)} years early at {cigarettesPerDay}/day
      </Text>

      {/* Micro source */}
      <Text style={styles.source}>Sources: WHO, CDC, NHS (2024)</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    position: 'relative',
  },
  radialGradient: {
    position: 'absolute',
    width: 400,
    height: 400,
    top: -50,
    borderRadius: 200,
  },
  dialContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
    position: 'relative',
  },
  glowOuter: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 40,
  },
  circleOuter: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(30, 20, 20, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleInner: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 4,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20, 10, 10, 0.9)',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ageSymbol: {
    fontSize: 32,
    fontWeight: theme.typography.fontWeightRegular,
    color: theme.common.white,
    opacity: 0.7,
    marginBottom: -4,
  },
  ageNumber: {
    fontSize: 96,
    fontWeight: theme.typography.fontWeightBold,
    color: theme.common.white,
    letterSpacing: -2,
  },
  label: {
    fontSize: theme.typography.fontSizeMD,
    fontWeight: theme.typography.fontWeightRegular,
    color: theme.common.white,
    opacity: 0.7,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  subline: {
    fontSize: theme.typography.fontSizeSM,
    fontWeight: theme.typography.fontWeightRegular,
    color: theme.common.white,
    opacity: 0.6,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  source: {
    fontSize: 11,
    fontWeight: theme.typography.fontWeightRegular,
    color: theme.common.white,
    opacity: 0.4,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  minimalistContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  minimalistNumber: {
    fontSize: 80,
    fontWeight: theme.typography.fontWeightBold,
    color: theme.common.white,
    letterSpacing: -2,
    textAlign: 'center',
  },
});
