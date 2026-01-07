import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  FadeIn,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useAIInsights } from '@/hooks/useAIQuestions';
import { theme, getSectionTheme } from '@/constants/theme';
import { PhaseTemplate } from '../PhaseTemplate';

const sectionTheme = getSectionTheme('F');

const TOTAL_DURATION = 10000;

// Circular progress dimensions - larger and thicker
const CIRCLE_SIZE = 220;
const STROKE_WIDTH = 14;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Progress bar component
const ProgressBar: React.FC<{
  label: string;
  startAt: number; // 0-1 when to start
  endAt: number;   // 0-1 when to end
  color: string;
  totalDuration: number;
}> = ({ label, startAt, endAt, color, totalDuration }) => {
  const width = useSharedValue(0);

  useEffect(() => {
    const startDelay = startAt * totalDuration;
    const duration = (endAt - startAt) * totalDuration;

    width.value = withDelay(
      startDelay,
      withTiming(100, { duration, easing: Easing.linear })
    );
  }, []);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View style={styles.progressBarContainer}>
      <Text style={styles.progressBarLabel}>{label}</Text>
      <View style={styles.progressBarTrack}>
        <Animated.View style={[styles.progressBarFillWrapper, barStyle]}>
          <LinearGradient
            colors={[color, color]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.progressBarGradient}
          />
        </Animated.View>
      </View>
    </View>
  );
};

export const F1LoadingScreen: React.FC = () => {
  const { nextPhase } = useOnboarding();
  const { triggerGeneration } = useAIInsights();
  const [percentage, setPercentage] = useState(0);
  const progress = useSharedValue(0);

  // Start progress animation
  useEffect(() => {
    // Animate progress
    progress.value = withTiming(1, {
      duration: TOTAL_DURATION,
      easing: Easing.linear,
    });

    // Update percentage display
    const percentageInterval = setInterval(() => {
      setPercentage((prev) => {
        if (prev < 100) {
          return Math.min(prev + 1, 100);
        }
        return prev;
      });
    }, TOTAL_DURATION / 100);

    // Trigger AI insights generation in the background
    triggerGeneration();

    // Auto-advance after loading complete
    const advanceTimer = setTimeout(() => {
      nextPhase();
    }, TOTAL_DURATION + 500);

    return () => {
      clearInterval(percentageInterval);
      clearTimeout(advanceTimer);
    };
  }, []);

  const animatedCircleProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <PhaseTemplate
      gradientColors={theme.sectionF.backgroundGradient}
      title="Calculating"
      titleFontSize={32}
      titleFontWeight="SemiBold"
      textAlign="center"
      hideButton
      scrollable={false}
      topPadding={theme.spacing['2xl']}
    >
      {/* Circular Progress */}
      <Animated.View
        entering={FadeIn.delay(200).duration(600)}
        style={styles.progressContainer}
      >
        <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
          {/* Background circle */}
          <Circle
            cx={CIRCLE_SIZE / 2}
            cy={CIRCLE_SIZE / 2}
            r={RADIUS}
            stroke="rgba(26, 35, 50, 0.12)"
            strokeWidth={STROKE_WIDTH}
            fill="transparent"
          />
          {/* Progress circle */}
          <AnimatedCircle
            cx={CIRCLE_SIZE / 2}
            cy={CIRCLE_SIZE / 2}
            r={RADIUS}
            stroke={sectionTheme.text}
            strokeWidth={STROKE_WIDTH}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedCircleProps}
            transform={`rotate(-90 ${CIRCLE_SIZE / 2} ${CIRCLE_SIZE / 2})`}
          />
        </Svg>

        {/* Center percentage */}
        <View style={styles.centerContent}>
          <Text style={styles.percentageText}>{percentage}%</Text>
        </View>
      </Animated.View>

      {/* Status text */}
      <Animated.View
        entering={FadeIn.delay(400).duration(500)}
        style={styles.statusContainer}
      >
        <Text style={styles.statusTitle}>Analyzing Results</Text>
        <Text style={styles.statusSubtitle}>Creating Personalized Plan</Text>
      </Animated.View>

      {/* Progress bars */}
      <Animated.View
        entering={FadeIn.delay(600).duration(500)}
        style={styles.barsContainer}
      >
        <ProgressBar
          label="Goals"
          startAt={0}
          endAt={0.33}
          color={sectionTheme.text}
          totalDuration={TOTAL_DURATION}
        />
        <ProgressBar
          label="Growth areas"
          startAt={0.33}
          endAt={0.66}
          color={sectionTheme.textSecondary}
          totalDuration={TOTAL_DURATION}
        />
        <ProgressBar
          label="Content"
          startAt={0.66}
          endAt={1}
          color={sectionTheme.text}
          totalDuration={TOTAL_DURATION}
        />
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  progressContainer: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: theme.spacing.xl,
  },
  centerContent: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 48,
    fontWeight: '700',
    color: sectionTheme.text,
    textAlign: 'center',
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing['2xl'],
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: sectionTheme.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  statusSubtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: sectionTheme.textSecondary,
    textAlign: 'center',
  },
  barsContainer: {
    width: '100%',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
  },
  progressBarContainer: {
    width: '100%',
  },
  progressBarLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: sectionTheme.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: 'rgba(26, 35, 50, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFillWrapper: {
    height: '100%',
    borderRadius: 3,
  },
  progressBarGradient: {
    flex: 1,
    borderRadius: 3,
  },
});
