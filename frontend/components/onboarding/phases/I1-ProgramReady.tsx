import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

export const I1ProgramReady: React.FC = () => {
  const { onboardingData } = useOnboarding();

  // Animation values
  const checkScale = useSharedValue(0);
  const ringScale = useSharedValue(0);

  useEffect(() => {
    // Animate check and ring
    checkScale.value = withDelay(400, withSpring(1, { damping: 12, stiffness: 100 }));
    ringScale.value = withDelay(600, withSpring(1, { damping: 15, stiffness: 80 }));
  }, []);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringScale.value,
  }));

  const programFeatures = [
    {
      icon: 'calendar' as const,
      title: '72-Hour Survival Plan',
      description: 'Guided through the hardest hours',
    },
    {
      icon: 'chatbubbles' as const,
      title: 'AI Craving Support',
      description: 'Help when you need it most',
    },
    {
      icon: 'trending-up' as const,
      title: 'Progress Tracking',
      description: 'Watch your body heal',
    },
  ];

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      buttonText="See My Program"
      continueButtonAppearDelay={1500}
      topPadding={20}
    >
      {/* Success Animation */}
      <Animated.View
        entering={FadeIn.delay(200).duration(400)}
        style={styles.successContainer}
      >
        <Animated.View style={[styles.outerRing, ringStyle]} />
        <Animated.View style={[styles.innerCircle, checkStyle]}>
          <Ionicons name="checkmark" size={48} color="#FFFFFF" />
        </Animated.View>
      </Animated.View>

      {/* Header */}
      <Animated.View
        entering={FadeIn.delay(600).duration(500)}
        style={styles.header}
      >
        <Text style={styles.title}>
          Your program is ready{onboardingData.name ? `, ${onboardingData.name}` : ''}
        </Text>
        <Text style={styles.subtitle}>
          We've created a personalized quit plan based on your unique profile and psychological patterns.
        </Text>
      </Animated.View>

      {/* Program Features */}
      <View style={styles.featuresList}>
        {programFeatures.map((feature, index) => (
          <Animated.View
            key={feature.title}
            entering={FadeInUp.delay(900 + index * 150).duration(400)}
            style={styles.featureItem}
          >
            <View style={styles.featureIcon}>
              <Ionicons name={feature.icon} size={22} color="#10B981" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          </Animated.View>
        ))}
      </View>

      {/* Encouragement */}
      <Animated.View
        entering={FadeIn.delay(1400).duration(500)}
        style={styles.encouragementContainer}
      >
        <Text style={styles.encouragementText}>
          "The decision to quit is the first step toward freedom."
        </Text>
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xl,
    height: 120,
  },
  outerRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  innerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: 26,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  featuresList: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
  },
  featureDescription: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    marginTop: 2,
  },
  encouragementContainer: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 12,
    padding: theme.spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: '#10B981',
  },
  encouragementText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    fontStyle: 'italic',
    color: '#059669',
    textAlign: 'center',
  },
});
