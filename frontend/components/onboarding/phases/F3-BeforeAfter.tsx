import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeInLeft,
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

export const F3BeforeAfter: React.FC = () => {
  const { onboardingData } = useOnboarding();

  // Calculate personalized stats
  const cigarettesPerDay = onboardingData.cigarettesPerDay || 20;
  const packetPrice = onboardingData.packetPrice || 15;
  const cigarettesPerPack = 20;

  const dailyCost = (cigarettesPerDay / cigarettesPerPack) * packetPrice;
  const yearlyCost = Math.round(dailyCost * 365);
  const yearlyHours = Math.round(cigarettesPerDay * 5 * 365 / 60); // 5 mins per cigarette

  // Animation values
  const dividerHeight = useSharedValue(0);

  useEffect(() => {
    // Animate divider
    dividerHeight.value = withDelay(
      600,
      withTiming(1, { duration: 800 })
    );
  }, []);

  const dividerStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: dividerHeight.value }],
  }));

  return (
    <PhaseTemplate
      images={[
        require('../../../assets/images/onboarding/F0.png'),
      ]}
      imageDescription="Cracked mirror reflection of user's face obscured by smoke"
      imageSize="medium"
      gradientColors={theme.sectionC.backgroundGradient}
      title="Two paths forward"
      titleFontSize={26}
      textAlign="center"
      buttonText="Continue"
      continueButtonAppearDelay={1800}
      scrollable={false}
    >
      {/* Comparison Container */}
      <View style={styles.comparisonContainer}>
        {/* Left Side - Keep Smoking */}
        <Animated.View
          entering={FadeInLeft.delay(400).duration(600)}
          style={[styles.side, styles.sideBad]}
        >
          <Text style={styles.sideHeaderText}>Keep Smoking</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <View style={[styles.pill, styles.pillBad]}>
                <Text style={[styles.statValue, styles.statValueBad]}>−${yearlyCost.toLocaleString()}</Text>
              </View>
              <Text style={styles.statLabel}>per year</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.pill, styles.pillBad]}>
                <Text style={[styles.statValue, styles.statValueBad]}>−{yearlyHours} hrs</Text>
              </View>
              <Text style={styles.statLabel}>wasted</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.pill, styles.pillBad]}>
                <Text style={[styles.statValue, styles.statValueBad]}>−5 yrs</Text>
              </View>
              <Text style={styles.statLabel}>years of life</Text>
            </View>
          </View>
        </Animated.View>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <Animated.View style={[styles.divider, dividerStyle]} />
          <Animated.View
            entering={FadeIn.delay(1000).duration(400)}
            style={styles.dividerOrb}
          >
            <Text style={styles.dividerText}>or</Text>
          </Animated.View>
        </View>

        {/* Right Side - Quit Today */}
        <Animated.View
          entering={FadeInRight.delay(600).duration(600)}
          style={[styles.side, styles.sideGood]}
        >
          <Text style={[styles.sideHeaderText, styles.sideHeaderTextGood]}>Quit Today</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <View style={[styles.pill, styles.pillGood]}>
                <Text style={[styles.statValue, styles.statValueGood]}>+${yearlyCost.toLocaleString()}</Text>
              </View>
              <Text style={styles.statLabel}>saved</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.pill, styles.pillGood]}>
                <Text style={[styles.statValue, styles.statValueGood]}>+{yearlyHours} hrs</Text>
              </View>
              <Text style={styles.statLabel}>reclaimed</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.pill, styles.pillGood]}>
                <Text style={[styles.statValue, styles.statValueGood]}>+10 yrs</Text>
              </View>
              <Text style={styles.statLabel}>life regained</Text>
            </View>
          </View>
        </Animated.View>
      </View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  comparisonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    marginBottom: theme.spacing.xl,
    gap: 12,
  },
  side: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  sideBad: {
    opacity: 0.7,
  },
  sideGood: {
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  sideHeaderText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: 600,
  },
  sideHeaderTextGood: {
    color: theme.sectionC.text,
    fontWeight: 600,
  },
  statsContainer: {
    gap: theme.spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyBold,
    color: theme.sectionC.text,
  },
  statValueBad: {
    color: theme.sectionC.textSecondary,
    fontFamily: theme.typography.fontFamilyMedium,
  },
  statValueGood: {
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  pillBad: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
  pillGood: {
    backgroundColor: theme.sectionC.text,
  },
  dividerContainer: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    position: 'absolute',
    width: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    top: 0,
    bottom: 0,
  },
  dividerOrb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F5F7F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dividerText: {
    fontSize: 10,
    fontFamily: theme.typography.fontFamilyMedium,
    color: theme.sectionC.textSecondary,
    textTransform: 'lowercase',
  },
});
