import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeInUp,
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { brandColors, theme } from '../../../constants/theme';

const TOTAL_DURATION = 10000;

// Circular progress dimensions
const CIRCLE_SIZE = 200;
const STROKE_WIDTH = 12;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Creates a stuttering "calculating" animation sequence
// Fast bursts, pauses, slow crawls - mimics actual computation
const createStutterSequence = (targetValue: number, totalDuration: number) => {
  'worklet';
  // Break into segments with varying speeds
  const segments = [
    { progress: 0.15, duration: 0.08, easing: Easing.out(Easing.quad) },   // Quick burst
    { progress: 0.22, duration: 0.12, easing: Easing.inOut(Easing.sin) },  // Slow down
    { progress: 0.35, duration: 0.06, easing: Easing.out(Easing.cubic) },  // Fast
    { progress: 0.42, duration: 0.14, easing: Easing.linear },             // Crawl
    { progress: 0.58, duration: 0.08, easing: Easing.out(Easing.quad) },   // Quick burst
    { progress: 0.65, duration: 0.10, easing: Easing.inOut(Easing.sin) },  // Pause-ish
    { progress: 0.78, duration: 0.12, easing: Easing.out(Easing.cubic) },  // Medium
    { progress: 0.85, duration: 0.08, easing: Easing.linear },             // Slow
    { progress: 0.92, duration: 0.06, easing: Easing.out(Easing.quad) },   // Quick
    { progress: 1.0, duration: 0.16, easing: Easing.out(Easing.cubic) },   // Final push
  ];

  return withSequence(
    ...segments.map((seg) =>
      withTiming(seg.progress * targetValue, {
        duration: seg.duration * totalDuration,
        easing: seg.easing,
      })
    )
  );
};

// Progress bar component
const ProgressBar: React.FC<{
  label: string;
  startAt: number;
  endAt: number;
  color: string;
  totalDuration: number;
}> = ({ label, startAt, endAt, color, totalDuration }) => {
  const width = useSharedValue(0);

  useEffect(() => {
    const startDelay = startAt * totalDuration;
    const barDuration = (endAt - startAt) * totalDuration;

    width.value = withDelay(startDelay, createStutterSequence(100, barDuration));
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

// Analysis Loading State
export const Calculating: React.FC = () => {
  const { setTypingComplete, setButtonText, nextPhase } = useOnboarding();
  const [percentage, setPercentage] = useState(0);
  const progress = useSharedValue(0);
  const hasAdvancedRef = useRef(false);

  // Stutter timeline for percentage sync (cumulative progress at each step)
  const stutterTimeline = [
    { progress: 0.15, time: 0.08 },
    { progress: 0.22, time: 0.20 },
    { progress: 0.35, time: 0.26 },
    { progress: 0.42, time: 0.40 },
    { progress: 0.58, time: 0.48 },
    { progress: 0.65, time: 0.58 },
    { progress: 0.78, time: 0.70 },
    { progress: 0.85, time: 0.78 },
    { progress: 0.92, time: 0.84 },
    { progress: 1.0, time: 1.0 },
  ];

  // Get stuttered progress based on elapsed time
  const getStutteredProgress = (elapsed: number): number => {
    const normalizedTime = elapsed / TOTAL_DURATION;

    let prevProgress = 0;
    let prevTime = 0;

    for (const point of stutterTimeline) {
      if (normalizedTime <= point.time) {
        // Interpolate within this segment
        const segmentProgress = (normalizedTime - prevTime) / (point.time - prevTime);
        return prevProgress + segmentProgress * (point.progress - prevProgress);
      }
      prevProgress = point.progress;
      prevTime = point.time;
    }
    return 1;
  };

  useEffect(() => {
    setButtonText('Continue');
    setTypingComplete(false);

    // Animate progress with stuttering effect
    progress.value = createStutterSequence(1, TOTAL_DURATION);

    // Update percentage display synced with stutter animation
    const startTime = Date.now();
    const percentageInterval = setInterval(() => {
      if (hasAdvancedRef.current) return;

      const elapsed = Date.now() - startTime;
      const progressValue = getStutteredProgress(elapsed);
      setPercentage(Math.round(Math.min(progressValue, 1) * 100));

      if (elapsed >= TOTAL_DURATION) {
        clearInterval(percentageInterval);
      }
    }, 16);

    // Complete and auto-advance
    const advanceTimer = setTimeout(() => {
      if (!hasAdvancedRef.current) {
        hasAdvancedRef.current = true;
        setPercentage(100);
        setTypingComplete(true);
        nextPhase();
      }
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
    <View style={styles.container}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.content}>
        {/* Title */}
        <Text style={styles.title}>Calculating</Text>

        {/* Circular Progress */}
        <View style={styles.progressContainer}>
          <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
            {/* Background circle */}
            <Circle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={RADIUS}
              stroke={brandColors.border}
              strokeWidth={STROKE_WIDTH}
              fill="transparent"
            />
            {/* Progress circle */}
            <AnimatedCircle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={RADIUS}
              stroke={brandColors.primary}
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
            <Text style={styles.percentage}>{percentage}%</Text>
          </View>
        </View>

        {/* Status text */}
        <Animated.View
          entering={FadeInUp.delay(200).duration(400)}
          style={styles.statusContainer}
        >
          <Text style={styles.statusTitle}>Analyzing your profile</Text>
          <Text style={styles.statusSubtitle}>Building your personalized plan</Text>
        </Animated.View>

        {/* Progress bars */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(500)}
          style={styles.barsContainer}
        >
          <ProgressBar
            label="Goals"
            startAt={0}
            endAt={0.33}
            color={brandColors.primary}
            totalDuration={TOTAL_DURATION}
          />
          <ProgressBar
            label="Growth areas"
            startAt={0.33}
            endAt={0.66}
            color={brandColors.textSecondary}
            totalDuration={TOTAL_DURATION}
          />
          <ProgressBar
            label="Content"
            startAt={0.66}
            endAt={1}
            color={brandColors.primary}
            totalDuration={TOTAL_DURATION}
          />
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: theme.spacing.xl,
  },
  progressContainer: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  centerContent: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 48,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
  },
  statusContainer: {
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: theme.spacing.xs,
  },
  statusSubtitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  barsContainer: {
    width: '100%',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.xl,
  },
  progressBarContainer: {
    width: '100%',
  },
  progressBarLabel: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: brandColors.border,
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

export default Calculating;
