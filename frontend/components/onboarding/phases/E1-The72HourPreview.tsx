import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown, FadeIn, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

const dayBreakdowns = [
  {
    day: 'Day 1',
    subtitle: 'The first 24 hours',
    color: '#EF4444',
    hours: [
      { time: 'Hour 1-2', state: 'Panic', description: "We explain what's happening" },
      { time: 'Hour 4-6', state: 'Bargaining', description: 'We catch the lies' },
      { time: 'Hour 8-12', state: 'Anxiety', description: 'We ground you' },
      { time: 'Hour 18-24', state: 'Fatigue', description: 'We guide rest' },
    ],
  },
  {
    day: 'Day 2',
    subtitle: 'Hours 24-48',
    color: '#8B5CF6',
    hours: [
      { time: 'Morning', state: 'Nostalgia', description: 'We reframe memories' },
      { time: 'Afternoon', state: 'Anger', description: 'We channel it' },
      { time: 'Evening', state: 'Doubt', description: 'We restore belief' },
      { time: 'Night', state: 'Hope', description: 'We reinforce progress' },
    ],
  },
  {
    day: 'Day 3',
    subtitle: 'Hours 48-72',
    color: '#10B981',
    hours: [
      { time: 'Morning', state: 'Clarity', description: 'You see the truth' },
      { time: 'Afternoon', state: 'Strength', description: 'You feel power' },
      { time: 'Evening', state: 'Freedom', description: 'You confirm it' },
      { time: 'Night', state: 'Victory', description: 'You celebrate' },
    ],
  },
];

export const E1The72HourPreview: React.FC = () => {
  const [expandedDay, setExpandedDay] = useState<number | null>(0);

  const toggleDay = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedDay(expandedDay === index ? null : index);
  };

  return (
    <PhaseTemplate
      images={[require('../../../assets/images/onboarding/E1.png')]}
      imageDescription="72 hour roadmap"
      gradientColors={theme.sectionC.backgroundGradient}
      textColor={theme.sectionC.text}
      textSecondaryColor={theme.sectionC.textSecondary}
      title="Your 72-hour roadmap"
      titleFontSize={29}
      titleMarginBottom={8}
      continueButtonAppearDelay={300}
      subtitle="Every hour mapped. Tap to explore each day."
      textAlign="center"
      imageSize="small"
      topPadding={20}
    >
      {/* Day timeline */}
      <View style={styles.daysContainer}>
        {dayBreakdowns.map((dayData, index) => (
          <Animated.View
            key={dayData.day}
            entering={FadeInDown.delay(200 + (index * 100)).duration(500)}
            style={styles.dayWrapper}
          >
            <TouchableOpacity
              style={styles.dayCard}
              onPress={() => toggleDay(index)}
              activeOpacity={0.8}
            >
              {/* Day header */}
              <View style={styles.dayHeader}>
                <View style={styles.dayInfo}>
                  <Text style={styles.dayTitle}>{dayData.day}</Text>
                  <Text style={styles.daySubtitle}>{dayData.subtitle.toUpperCase()}</Text>
                </View>
                <Ionicons
                  name={expandedDay === index ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={theme.sectionC.textSecondary}
                />
              </View>

              {/* Expanded content */}
              {expandedDay === index && (
                <Animated.View
                  entering={FadeInDown.duration(200)}
                  style={styles.hoursContainer}
                >
                  {dayData.hours.map((hour, hourIndex) => (
                    <View key={hourIndex} style={styles.hourItem}>
                      <View style={styles.hourDot} />
                      <View style={styles.hourContent}>
                        <View style={styles.hourTitleRow}>
                          <Text style={styles.hourState}>{hour.state}</Text>
                          <View style={styles.hourTimePill}>
                            <Text style={styles.hourTimeText}>{hour.time}</Text>
                          </View>
                        </View>
                        <Text style={styles.hourDescription}>{hour.description}</Text>
                      </View>
                    </View>
                  ))}
                </Animated.View>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  daysContainer: {
    gap: theme.spacing.sm + 2,
    paddingHorizontal: theme.spacing.md,
  },
  dayWrapper: {
    width: '100%',
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    overflow: 'hidden',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    gap: theme.spacing.sm + 2,
  },
  dayInfo: {
    flex: 1,
  },
  dayTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilyBold,
    fontWeight: 500,
    color: theme.sectionC.text,
    marginBottom: 2,
  },
  daySubtitle: {
    fontSize: 10,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.textSecondary,
    letterSpacing: 0.8,
  },
  hoursContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.06)',
  },
  hourItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  hourDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.sectionC.textSecondary,
    marginTop: 6,
    opacity: 0.4,
  },
  hourContent: {
    flex: 1,
  },
  hourTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: theme.spacing.sm,
  },
  hourState: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyBold,
    fontWeight: 500,
    color: theme.sectionC.text,
    flex: 1,
  },
  hourTimePill: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  hourTimeText: {
    fontSize: 9,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  hourDescription: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    lineHeight: 17,
  },
});
