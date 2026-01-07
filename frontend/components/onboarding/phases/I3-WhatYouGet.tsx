import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

interface FeatureItem {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  color: string;
}

const features: FeatureItem[] = [
  {
    icon: 'calendar',
    title: '72-Hour Survival Guide',
    description: 'Hour-by-hour support through the critical first days when 90% of quitters fail.',
    color: '#EF4444',
  },
  {
    icon: 'chatbubbles',
    title: 'AI Craving Coach',
    description: 'Instant, personalized support when cravings hit. Available 24/7, trained on what works.',
    color: '#8B5CF6',
  },
  {
    icon: 'pulse',
    title: 'Health Recovery Timeline',
    description: 'Watch your body heal in real-time with precise health milestones and celebrations.',
    color: '#10B981',
  },
  {
    icon: 'wallet',
    title: 'Money Saved Tracker',
    description: 'See exactly how much you\'re saving. Set goals for what to buy with your savings.',
    color: '#F59E0B',
  },
  {
    icon: 'moon',
    title: 'Daily Check-ins',
    description: 'Build new habits with morning and evening reflections tailored to your journey.',
    color: '#3B82F6',
  },
  {
    icon: 'flash',
    title: 'Panic Button',
    description: 'One tap brings instant exercises, breathing techniques, and distraction activities.',
    color: '#EC4899',
  },
  {
    icon: 'trophy',
    title: 'Achievement System',
    description: 'Celebrate every milestone with shareable badges that show your progress.',
    color: '#F97316',
  },
  {
    icon: 'analytics',
    title: 'Trigger Insights',
    description: 'Learn your patterns and get personalized strategies for your specific triggers.',
    color: '#06B6D4',
  },
];

export const I3WhatYouGet: React.FC = () => {
  const { onboardingData } = useOnboarding();

  // Calculate personalized stats
  const cigarettesPerDay = onboardingData.cigarettesPerDay || 20;
  const packetPrice = onboardingData.packetPrice || 15;
  const cigarettesPerPack = 20;
  const dailyCost = (cigarettesPerDay / cigarettesPerPack) * packetPrice;
  const yearlySavings = Math.round(dailyCost * 365);

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      buttonText="Start My Free Trial"
      continueButtonAppearDelay={1000}
      topPadding={10}
    >
      {/* Header */}
      <Animated.View
        entering={FadeIn.delay(200).duration(500)}
        style={styles.header}
      >
        <Text style={styles.eyebrow}>EVERYTHING YOU NEED</Text>
        <Text style={styles.title}>What's Included</Text>
        <Text style={styles.subtitle}>
          Science-backed tools designed to help you quit for good.
        </Text>
      </Animated.View>

      {/* Value Proposition */}
      <Animated.View
        entering={FadeIn.delay(400).duration(500)}
        style={styles.valueCard}
      >
        <View style={styles.valueRow}>
          <View style={styles.valueItem}>
            <Text style={styles.valueNumber}>${yearlySavings.toLocaleString()}</Text>
            <Text style={styles.valueLabel}>potential yearly savings</Text>
          </View>
          <View style={styles.valueDivider} />
          <View style={styles.valueItem}>
            <Text style={styles.valueNumber}>+10</Text>
            <Text style={styles.valueLabel}>years of life regained</Text>
          </View>
        </View>
      </Animated.View>

      {/* Features Grid */}
      <View style={styles.featuresContainer}>
        {features.map((feature, index) => (
          <Animated.View
            key={feature.title}
            entering={FadeInUp.delay(500 + index * 80).duration(400)}
            style={styles.featureCard}
          >
            <View style={[styles.featureIcon, { backgroundColor: feature.color + '15' }]}>
              <Ionicons name={feature.icon} size={24} color={feature.color} />
            </View>
            <Text style={styles.featureTitle}>{feature.title}</Text>
            <Text style={styles.featureDescription}>{feature.description}</Text>
          </Animated.View>
        ))}
      </View>

      {/* Guarantee */}
      <Animated.View
        entering={FadeIn.delay(1200).duration(500)}
        style={styles.guaranteeCard}
      >
        <Ionicons name="shield-checkmark" size={24} color="#10B981" />
        <View style={styles.guaranteeContent}>
          <Text style={styles.guaranteeTitle}>30-Day Money Back Guarantee</Text>
          <Text style={styles.guaranteeText}>
            If you haven't quit smoking within 30 days, we'll refund you in full. No questions asked.
          </Text>
        </View>
      </Animated.View>

      {/* Bottom Padding */}
      <View style={styles.bottomPadding} />
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
  },
  eyebrow: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#10B981',
    letterSpacing: 1.5,
    marginBottom: theme.spacing.xs,
  },
  title: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    lineHeight: 22,
  },
  valueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueItem: {
    flex: 1,
    alignItems: 'center',
  },
  valueDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  valueNumber: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#10B981',
  },
  valueLabel: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  featuresContainer: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  featureTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    marginBottom: theme.spacing.xs,
  },
  featureDescription: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    lineHeight: 19,
  },
  guaranteeCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 12,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
    alignItems: 'flex-start',
  },
  guaranteeContent: {
    flex: 1,
  },
  guaranteeTitle: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#059669',
    marginBottom: 4,
  },
  guaranteeText: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: '#047857',
    lineHeight: 19,
  },
  bottomPadding: {
    height: theme.spacing['3xl'],
  },
});
