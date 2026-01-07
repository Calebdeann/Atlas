import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  lightbulb: 'bulb',
  heart: 'heart',
  brain: 'analytics',
  target: 'flag',
  shield: 'shield-checkmark',
};

const ICON_COLORS: Record<string, string> = {
  lightbulb: '#F59E0B',
  heart: '#EC4899',
  brain: '#8B5CF6',
  target: '#10B981',
  shield: '#3B82F6',
};

export const F4YourInsights: React.FC = () => {
  const { onboardingData } = useOnboarding();

  const insights = onboardingData.aiInsights || [
    // Fallback insights if none generated
    {
      id: 'fallback_1',
      title: 'Pattern Recognition',
      description: 'Your triggers follow a common pattern that 73% of successful quitters have overcome.',
      icon: 'brain' as const,
    },
    {
      id: 'fallback_2',
      title: 'Ready for Change',
      description: 'The self-awareness you\'ve shown puts you ahead of most people starting their quit journey.',
      icon: 'lightbulb' as const,
    },
  ];

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      buttonText="Continue"
      continueButtonAppearDelay={1500}
      topPadding={20}
    >
      {/* Header */}
      <Animated.View
        entering={FadeIn.delay(200).duration(500)}
        style={styles.header}
      >
        <Text style={styles.eyebrow}>PERSONALIZED FOR YOU</Text>
        <Text style={styles.title}>
          Your Insights{onboardingData.name ? `, ${onboardingData.name}` : ''}
        </Text>
        <Text style={styles.subtitle}>
          Based on your answers, here's what we discovered about your relationship with smoking.
        </Text>
      </Animated.View>

      {/* Insights List */}
      <View style={styles.insightsList}>
        {insights.map((insight, index) => (
          <Animated.View
            key={insight.id}
            entering={FadeInUp.delay(400 + index * 200).duration(500)}
            style={styles.insightCard}
          >
            <View style={[styles.insightIcon, { backgroundColor: ICON_COLORS[insight.icon] + '20' }]}>
              <Ionicons
                name={ICON_MAP[insight.icon] || 'bulb'}
                size={24}
                color={ICON_COLORS[insight.icon] || '#F59E0B'}
              />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>{insight.title}</Text>
              <Text style={styles.insightDescription}>{insight.description}</Text>
            </View>
          </Animated.View>
        ))}
      </View>

      {/* Footer */}
      <Animated.View
        entering={FadeIn.delay(1000).duration(500)}
        style={styles.footer}
      >
        <View style={styles.footerCard}>
          <Ionicons name="sparkles" size={20} color="#10B981" />
          <Text style={styles.footerText}>
            We'll use these insights to customize your quit plan.
          </Text>
        </View>
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.xl,
  },
  eyebrow: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#10B981',
    letterSpacing: 1.5,
    marginBottom: theme.spacing.sm,
  },
  title: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    lineHeight: 24,
  },
  insightsList: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  insightIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 17,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    marginBottom: theme.spacing.xs,
  },
  insightDescription: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    lineHeight: 21,
  },
  footer: {
    marginTop: theme.spacing.md,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 12,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  footerText: {
    flex: 1,
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    color: '#059669',
  },
});
