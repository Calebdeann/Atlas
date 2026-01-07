import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { theme } from '@/constants/theme';
import { PhaseTemplate } from '../PhaseTemplate';

// Result tile with gradient progress bar like the reference image
const ResultTile: React.FC<{
  value: number;
  label: string;
  delay: number;
}> = ({ value, label, delay }) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(value / 100, { duration: 1200, easing: Easing.out(Easing.cubic) })
    );
  }, []);

  const knobStyle = useAnimatedStyle(() => ({
    left: `${progress.value * 100}%`,
  }));

  return (
    <View style={styles.tile}>
      <Text style={styles.tileValue}>{value}%</Text>
      <View style={styles.progressContainer}>
        <LinearGradient
          colors={['#22C55E', '#84CC16', '#EAB308', '#F97316', '#EF4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.progressTrack}
        />
        <Animated.View style={[styles.progressKnob, knobStyle]} />
      </View>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
};

export const F2AnalysisComplete: React.FC = () => {
  const { onboardingData } = useOnboarding();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const calculateReadinessScore = () => {
    let score = 68;
    if (onboardingData.cravingTriggers?.length) score += 7;
    if (onboardingData.runningFrom?.length) score += 6;
    if (onboardingData.values?.length) score += 7;
    if ((onboardingData.aiQuestionAnswers?.length ?? 0) >= 3) score += 6;
    return Math.min(score, 94);
  };

  const readinessScore = calculateReadinessScore();

  return (
    <PhaseTemplate
      images={[require('../../../assets/images/onboarding/C0-transition.png')]}
      imageDescription="Results visualization"
      imageSize="medium"
      gradientColors={theme.sectionF.backgroundGradient}
      gradientSpread={0.3}
      gradientStrength={1}
      title="Your Results"
      titleFontSize={32}
      titleFontWeight="Bold"
      textAlign="center"
      topPadding={40}
      imageVerticalPadding={0}
      imageVerticalOffset={10}
      imageFadeDuration={800}
      titleAppearDelay={600}
      continueButtonAppearDelay={2200}
      buttonText="What comes next?"
      scrollable={false}
    >
      {/* Two tiles side by side */}
      <Animated.View
        entering={FadeInUp.delay(1000).duration(600)}
        style={styles.tilesRow}
      >
        <ResultTile
          value={73}
          label="Success rate with Smokeless"
          delay={1200}
        />
        <ResultTile
          value={readinessScore}
          label="Your readiness score"
          delay={1400}
        />
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  tilesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.md,
  },
  tile: {
    flex: 1,
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  tileValue: {
    fontSize: 40,
    fontFamily: theme.typography.fontFamilyBold,
    color: '#FFFFFF',
    marginBottom: 16,
  },
  progressContainer: {
    width: '100%',
    height: 12,
    position: 'relative',
    marginBottom: 12,
  },
  progressTrack: {
    width: '100%',
    height: 12,
    borderRadius: 6,
  },
  progressKnob: {
    position: 'absolute',
    top: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginLeft: -8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tileLabel: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyMedium,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
});
