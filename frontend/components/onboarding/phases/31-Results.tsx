import React, { useEffect } from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeInUp,
  FadeInDown,
} from 'react-native-reanimated';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { brandColors, theme } from '../../../constants/theme';

// Map quit motives to display labels
const MOTIVE_LABELS: Record<string, string> = {
  health: 'Your Health',
  family: 'Your Family',
  financial: 'Your Finances',
  selfimprovement: 'Self Growth',
  other: 'Personal Reasons',
};

// Map whenStarted to approximate years
const WHEN_STARTED_YEARS: Record<string, number> = {
  'under18': 15, // Assume started around 15
  '18-24': 21,
  '25-34': 29,
  '35-45': 40,
  '45+': 50,
};

// Stat card component
const StatCard: React.FC<{
  value: string;
  label: string;
  delay: number;
  highlight?: boolean;
}> = ({ value, label, delay, highlight }) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(500).springify()}
    style={[styles.statCard, highlight && styles.statCardHighlight]}
  >
    <Text style={[styles.statValue, highlight && styles.statValueHighlight]}>
      {value}
    </Text>
    <Text style={[styles.statLabel, highlight && styles.statLabelHighlight]}>
      {label}
    </Text>
  </Animated.View>
);

// Insight row component
const InsightRow: React.FC<{
  icon: string;
  text: string;
  delay: number;
  isLast?: boolean;
}> = ({ icon, text, delay, isLast }) => (
  <Animated.View
    entering={FadeIn.delay(delay).duration(400)}
    style={[styles.insightRow, isLast && styles.insightRowLast]}
  >
    <Text style={styles.insightIcon}>{icon}</Text>
    <Text style={styles.insightText}>{text}</Text>
  </Animated.View>
);

export const Results: React.FC = () => {
  const { onboardingData, setButtonText, setTypingComplete } = useOnboarding();

  const name = onboardingData.name?.trim() || '';
  const cigarettesPerDay = onboardingData.cigarettesPerDay || 20;
  const packCost = onboardingData.packCost || 15;
  const age = onboardingData.age || 35;
  const whenStarted = onboardingData.whenStarted || '18-24';
  const quitMotives = onboardingData.quitMotives || [];
  const triedBefore = onboardingData.triedBefore;
  const hardestPart = onboardingData.hardestPart || [];

  // Calculate smoking stats
  const startAge = WHEN_STARTED_YEARS[whenStarted];
  const yearsSmoked = Math.max(1, age - startAge);
  const totalCigarettes = Math.round(cigarettesPerDay * 365 * yearsSmoked);
  const totalSpent = Math.round((cigarettesPerDay / 20) * packCost * 365 * yearsSmoked);

  // Format large numbers
  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${Math.round(num / 1000)}K`;
    return num.toLocaleString();
  };

  // Get primary motive for personalized messaging
  const primaryMotive = quitMotives[0] || 'health';
  const motiveLabel = MOTIVE_LABELS[primaryMotive] || 'Your Wellbeing';

  // Build subtitle based on whether name exists
  const subtitle = name
    ? `${name}, here's what we found`
    : "Here's what we found";

  useEffect(() => {
    setButtonText('Continue');
    setTypingComplete(true);
  }, []);

  return (
    <ScrollView style={styles.container}>
      {/* Header with checkmark */}
      <Animated.View
        entering={FadeIn.duration(500)}
        style={styles.header}
      >
        <View style={styles.checkmarkCircle}>
          <Text style={styles.checkmark}>✓</Text>
        </View>
        <Text style={styles.title}>Analysis Complete</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </Animated.View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <StatCard
          value={`${yearsSmoked}`}
          label={yearsSmoked === 1 ? 'Year Smoking' : 'Years Smoking'}
          delay={300}
        />
        <StatCard
          value={`$${formatNumber(totalSpent)}`}
          label="Spent on Smoking"
          delay={400}
          highlight
        />
        <StatCard
          value={formatNumber(totalCigarettes)}
          label="Cigarettes Smoked"
          delay={500}
        />
      </View>

      {/* Personalized insights section */}
      <Animated.View
        entering={FadeInDown.delay(700).duration(500)}
        style={styles.insightsContainer}
      >
        <Text style={styles.insightsTitle}>We understand your journey</Text>

        <InsightRow
          icon="🎯"
          text={`${motiveLabel} ${quitMotives.length > 1 ? `and ${quitMotives.length - 1} more reasons` : 'matters most to you'}`}
          delay={800}
        />

        {triedBefore && (
          <InsightRow
            icon="💪"
            text="You've tried before — that takes courage"
            delay={900}
          />
        )}

        {hardestPart.length > 0 && (
          <InsightRow
            icon="🧠"
            text="We know exactly where you struggle"
            delay={1000}
          />
        )}

        <InsightRow
          icon="📊"
          text="Our method is built on data from 20,000+ quitters"
          delay={1100}
        />

        <InsightRow
          icon="🔬"
          text="Your triggers inform a science-backed approach"
          delay={1200}
        />

        <InsightRow
          icon="✨"
          text="Your plan is tailored to your unique profile"
          delay={1300}
          isLast
        />
      </Animated.View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  checkmarkCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: brandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    borderWidth: 3,
    borderColor: brandColors.borderDark,
    shadowColor: brandColors.borderDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  checkmark: {
    fontSize: 32,
    color: brandColors.white,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  statCardHighlight: {
    borderColor: brandColors.primary,
    backgroundColor: brandColors.primary,
  },
  statValue: {
    fontSize: 24,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
    marginBottom: theme.spacing.xs,
  },
  statValueHighlight: {
    color: brandColors.white,
  },
  statLabelHighlight: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statLabel: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
    textAlign: 'center',
  },
  insightsContainer: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  insightsTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: theme.spacing.md,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: brandColors.border,
  },
  insightIcon: {
    fontSize: 20,
    marginRight: theme.spacing.md,
  },
  insightText: {
    flex: 1,
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.text,
    lineHeight: 22,
  },
  insightRowLast: {
    borderBottomWidth: 0,
  },
});

export default Results;
