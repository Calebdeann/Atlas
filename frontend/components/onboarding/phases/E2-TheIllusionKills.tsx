import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

const illusionExamples = [
  {
    icon: 'sunny-outline' as const,
    iconColor: '#F59E0B',
    iconBg: '#FEF4D1',
    illusion: 'Morning cigarette',
    truth: 'Non-smokers wake up fine. This is withdrawal, not need.',
  },
  {
    icon: 'happy-outline' as const,
    iconColor: '#8B5CF6',
    iconBg: '#E9D5FF',
    illusion: 'Relaxation',
    truth: 'Smoking never relaxed you. It only relieved withdrawal.',
  },
  {
    icon: 'warning-outline' as const,
    iconColor: '#EF4444',
    iconBg: '#FEE2E2',
    illusion: '"Just one"',
    truth: "One puff = full relapse. There's no such thing as control.",
  },
];

export const E2TheIllusionKills: React.FC = () => {
  return (
    <PhaseTemplate
      images={[require('../../../assets/images/onboarding/E2.png')]}
      imageDescription="Craving illustration"
      gradientColors={theme.sectionC.backgroundGradient}
      textColor={theme.sectionC.text}
      textSecondaryColor={theme.sectionC.textSecondary}
      title="Every craving is a lie. We kill that lie for you."
      titleFontSize={29}
      continueButtonAppearDelay={400}
      titleMarginBottom={8}
      subtitle="You don't have to suffer through cravings."
      textAlign="center"
      imageSize="small"
      topPadding={20}
    >
      {/* Conversation flow */}
      <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.conversationSection}>
        <Text style={styles.sectionTitle}>Here's how it works</Text>

        <View style={styles.messageCard}>
          <View style={styles.messageRow}>
            <View style={styles.messageIconContainer}>
              <Ionicons name="person-outline" size={20} color="#6B7280" />
            </View>
            <View style={styles.messageContent}>
              <Text style={styles.messageLabel}>You feel</Text>
              <Text style={styles.messageText}>"I want one"</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.messageRow}>
            <View style={[styles.messageIconContainer, { backgroundColor: '#EAF3F7' }]}>
              <Ionicons name="flash-outline" size={20} color="#0EA5E9" />
            </View>
            <View style={styles.messageContent}>
              <Text style={styles.messageLabel}>App responds instantly</Text>
              <Text style={styles.messageText}>
                "That's not a need — that's the addiction dying"
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* Illusions list */}
      <Animated.View entering={FadeInDown.delay(300).duration(600)} style={styles.illusionsSection}>
        <Text style={styles.sectionTitle}>Common illusions we expose</Text>

        {illusionExamples.map((item, index) => (
          <Animated.View
            key={index}
            entering={FadeInDown.delay(400 + (index * 100)).duration(500)}
            style={styles.illusionCard}
          >
            <View style={[styles.illusionIcon, { backgroundColor: item.iconBg }]}>
              <Ionicons name={item.icon} size={24} color={item.iconColor} />
            </View>
            <View style={styles.illusionContent}>
              <Text style={styles.illusionTitle}>{item.illusion}</Text>
              <Text style={styles.illusionTruth}>{item.truth}</Text>
            </View>
          </Animated.View>
        ))}
      </Animated.View>

      {/* The Pattern */}
      <Animated.View entering={FadeInDown.delay(700).duration(600)} style={styles.patternSection}>
        <Text style={styles.sectionTitle}>The pattern</Text>

        <View style={styles.patternCard}>
          <View style={styles.patternSteps}>
            <View style={styles.patternStep}>
              <View style={[styles.patternIcon, { backgroundColor: '#FEF4D1' }]}>
                <Ionicons name="analytics-outline" size={18} color="#F59E0B" />
              </View>
              <Text style={styles.patternLabel}>Detects</Text>
            </View>

            <Ionicons name="arrow-forward" size={16} color="#D1D5DB" style={styles.patternArrow} />

            <View style={styles.patternStep}>
              <View style={[styles.patternIcon, { backgroundColor: '#EAF3F7' }]}>
                <Ionicons name="bulb-outline" size={18} color="#0EA5E9" />
              </View>
              <Text style={styles.patternLabel}>Truth</Text>
            </View>

            <Ionicons name="arrow-forward" size={16} color="#D1D5DB" style={styles.patternArrow} />

            <View style={styles.patternStep}>
              <View style={[styles.patternIcon, { backgroundColor: '#D1FAE5' }]}>
                <Ionicons name="checkmark-circle-outline" size={18} color="#10B981" />
              </View>
              <Text style={styles.patternLabel}>Forward</Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  conversationSection: {
    paddingHorizontal: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilyBold,
    color: theme.sectionC.text,
    textAlign: 'center',
    fontWeight: 500,
    marginBottom: theme.spacing.md,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  messageIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  messageContent: {
    flex: 1,
  },
  messageLabel: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyMedium,
    color: theme.sectionC.textSecondary,
    marginBottom: 4,
  },
  messageText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    lineHeight: 21,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: theme.spacing.md,
  },
  illusionsSection: {
    paddingHorizontal: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  illusionCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  illusionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  illusionContent: {
    flex: 1,
  },
  illusionTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    marginBottom: 4,
  },
  illusionTruth: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    lineHeight: 20,
  },
  patternSection: {
    paddingHorizontal: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  patternCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  patternSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  patternStep: {
    alignItems: 'center',
    flex: 1,
  },
  patternIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs - 2,
  },
  patternLabel: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    textAlign: 'center',
  },
  patternArrow: {
    marginHorizontal: theme.spacing.xs - 2,
  },
  closingText: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    textAlign: 'center',
  },
});
