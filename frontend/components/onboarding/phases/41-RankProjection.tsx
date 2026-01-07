import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { brandColors, theme } from '../../../constants/theme';

// Smokeless Projection - When we expect them to be 100% cured
export const RankProjection: React.FC = () => {
  const { onboardingData } = useOnboarding();
  const userName = onboardingData.name;

  // Calculate projected date (30 days from now)
  const projectedDate = new Date();
  projectedDate.setDate(projectedDate.getDate() + 30);
  const dateString = projectedDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const milestones = [
    { day: 'Day 1', label: 'Cravings peak', complete: false },
    { day: 'Day 3', label: 'Nicotine-free', complete: false },
    { day: 'Week 2', label: 'Easier days', complete: false },
    { day: 'Day 30', label: '100% Smokeless', complete: false, final: true },
  ];

  return (
    <View style={styles.container}>
      {/* Lessly mascot with speech bubble */}
      <View style={styles.lesslyContainer}>
        <Animated.View
          entering={FadeIn.delay(200).duration(500)}
          style={styles.bubbleWrapper}
        >
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>
              Based on your profile{userName ? `, ${userName}` : ''}...
            </Text>
          </View>
          <View style={styles.bubbleTail} />
          <View style={styles.bubbleTailInner} />
        </Animated.View>
        <Animated.Image
          entering={FadeIn.delay(0).duration(400)}
          source={require('../../../assets/images/lessly/thinking.png')}
          style={styles.lesslyImage}
          resizeMode="contain"
        />
      </View>

      <Animated.View
        entering={FadeIn.delay(700).duration(500)}
        style={styles.projectionCard}
      >
        <Animated.Text
          entering={FadeIn.delay(900).duration(400)}
          style={styles.expectLabel}
        >
          We expect you to be
        </Animated.Text>
        <Animated.Text
          entering={FadeIn.delay(1100).duration(400)}
          style={styles.smokelessText}
        >
          100% Smokeless
        </Animated.Text>
        <Animated.View
          entering={FadeIn.delay(1300).duration(400)}
          style={styles.dateContainer}
        >
          <Text style={styles.byLabel}>by</Text>
          <Text style={styles.dateText}>{dateString}</Text>
        </Animated.View>
      </Animated.View>

      {/* Timeline */}
      <View style={styles.timelineContainer}>
        <Animated.View
          entering={FadeIn.delay(1600).duration(500)}
          style={styles.timelineLine}
        />
        {milestones.map((milestone, index) => (
          <Animated.View
            key={index}
            entering={FadeIn.delay(1700 + index * 200).duration(400)}
            style={styles.milestoneItem}
          >
            <View style={[
              styles.milestoneDot,
              milestone.final && styles.milestoneDotFinal,
            ]}>
              {milestone.final && (
                <View style={styles.milestoneDotInner} />
              )}
            </View>
            <Text style={[
              styles.milestoneDay,
              milestone.final && styles.milestoneDayFinal,
            ]}>
              {milestone.day}
            </Text>
            <Text style={[
              styles.milestoneLabel,
              milestone.final && styles.milestoneLabelFinal,
            ]}>
              {milestone.label}
            </Text>
          </Animated.View>
        ))}
      </View>

      <Animated.Text
        entering={FadeIn.delay(2400).duration(500)}
        style={styles.footer}
      >
        Your journey starts today.
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
  },
  lesslyContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  bubbleWrapper: {
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  bubble: {
    backgroundColor: brandColors.white,
    borderWidth: 3,
    borderColor: brandColors.border,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  bubbleText: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    textAlign: 'center',
  },
  bubbleTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: brandColors.border,
    marginTop: -1,
  },
  bubbleTailInner: {
    position: 'absolute',
    bottom: 46,
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 11,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: brandColors.white,
  },
  lesslyImage: {
    width: 100,
    height: 100,
  },
  projectionCard: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 3,
    borderColor: brandColors.border,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  expectLabel: {
    fontSize: theme.typography.fontSizeSM,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: theme.spacing.xs,
  },
  smokelessText: {
    fontSize: theme.typography.fontSizeXL,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
    marginBottom: theme.spacing.sm,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: theme.spacing.sm,
  },
  byLabel: {
    fontSize: theme.typography.fontSizeMD,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  dateText: {
    fontSize: theme.typography.fontSizeXL,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  timelineContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    top: 8,
    left: 32,
    right: 32,
    height: 3,
    backgroundColor: brandColors.border,
    borderRadius: 2,
  },
  milestoneItem: {
    alignItems: 'center',
    flex: 1,
  },
  milestoneDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: brandColors.primary,
    marginBottom: theme.spacing.sm,
    zIndex: 1,
  },
  milestoneDotFinal: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: brandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  milestoneDotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: brandColors.white,
  },
  milestoneDay: {
    fontSize: theme.typography.fontSizeXS,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 2,
  },
  milestoneDayFinal: {
    color: brandColors.text,
    fontFamily: theme.typography.fontFamilyBold,
  },
  milestoneLabel: {
    fontSize: 10,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
  },
  milestoneLabelFinal: {
    color: brandColors.text,
    fontFamily: theme.typography.fontFamilyMedium,
  },
  footer: {
    fontSize: theme.typography.fontSizeLG,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginTop: 'auto',
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
  },
});

export default RankProjection;
