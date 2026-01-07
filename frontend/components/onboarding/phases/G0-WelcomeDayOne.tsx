import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { SmokelessCard } from '../SmokelessCard';
import { theme } from '../../../constants/theme';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { Ionicons } from '@expo/vector-icons';

export const G0WelcomeDayOne: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();

  // Ensure timer starts at exactly now (0:00:00) when viewing this page for the first time
  useEffect(() => {
    const initializeTimer = async () => {
      if (!onboardingData.timerStarted) {
        const now = new Date().toISOString();
        await updateData({
          timerStarted: now,
          quitDate: now,
        });
      }
    };

    initializeTimer();
  }, []);

  return (
    <PhaseTemplate
      gradientColors={theme.sectionG.backgroundGradient}
      title="You've taken back your life."
      subtitle="Welcome to a better tomorrow."
      textAlign="center"
      continueButtonAppearDelay={1000}
      textColor={theme.sectionG.text}
      textSecondaryColor={theme.sectionG.textSecondary}
      topPadding={40}
    >
      <Animated.View entering={FadeInDown.delay(600).duration(800)} style={styles.cardContainer}>
        <SmokelessCard
          data={{
            name: onboardingData.name || 'Your Name',
            quitDate: onboardingData.quitDate ? new Date(onboardingData.quitDate) : new Date(),
            yearsReclaimed: 0,
            achievementCount: 0,
          }}
        />
        <Text style={styles.cardMessage}>
          Every second counts. Your body is already healing.
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(800).duration(600)} style={styles.milestoneContainer}>
        <Text style={styles.milestoneTitle}>First milestones</Text>
        <View style={styles.milestoneItem}>
          <View style={styles.milestoneIconContainer}>
            <Ionicons name="heart" size={20} color="#EF4444" />
          </View>
          <View style={styles.milestoneTextContainer}>
            <Text style={styles.milestoneTime}>20 minutes</Text>
            <Text style={styles.milestoneDescription}>Heart rate normalizes</Text>
          </View>
        </View>
        <View style={styles.milestoneItem}>
          <View style={styles.milestoneIconContainer}>
            <Ionicons name="fitness" size={20} color="#F59E0B" />
          </View>
          <View style={styles.milestoneTextContainer}>
            <Text style={styles.milestoneTime}>12 hours</Text>
            <Text style={styles.milestoneDescription}>Carbon monoxide levels drop</Text>
          </View>
        </View>
        <View style={styles.milestoneItem}>
          <View style={styles.milestoneIconContainer}>
            <Ionicons name="shield-checkmark" size={20} color="#22C55E" />
          </View>
          <View style={styles.milestoneTextContainer}>
            <Text style={styles.milestoneTime}>24 hours</Text>
            <Text style={styles.milestoneDescription}>Heart attack risk begins to decrease</Text>
          </View>
        </View>
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  cardMessage: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: theme.typography.fontFamilyMedium,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
  },
  milestoneContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  milestoneTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#1A2332',
    marginBottom: 16,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  milestoneIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  milestoneTextContainer: {
    flex: 1,
  },
  milestoneTime: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#1A2332',
    marginBottom: 2,
  },
  milestoneDescription: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: theme.typography.fontFamilyRegular,
    color: '#6B7280',
    lineHeight: 20,
  },
});
