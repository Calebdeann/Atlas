import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import SafeAreaView from '@/components/SafeAreaView';
import { Ionicons } from '@expo/vector-icons';
import { theme, brandColors } from '@/constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import recoveryData from '@/data/recovery.json';
import { useTimerStats } from '@/hooks/useTimer';

interface RecoveryItem {
  name: string;
  time: string;
  description: string;
}

interface RecoveryModule {
  title: string;
  items: RecoveryItem[];
  icon: string;
  color: string;
  backgroundColor: string;
}

// Map recovery data to modules with icons and colors
const allRecoveryModules: RecoveryModule[] = [
  {
    title: 'Blood pressure',
    items: [
      ...recoveryData.Immediate_0_24_hours.filter(item =>
        item.name.toLowerCase().includes('blood pressure') ||
        item.name.toLowerCase().includes('heart rate')
      ),
      ...recoveryData.Hours_24_72.filter(item =>
        item.name.toLowerCase().includes('blood pressure') ||
        item.name.toLowerCase().includes('heart rate')
      ),
      ...recoveryData.Week_1_Days_4_7.filter(item =>
        item.name.toLowerCase().includes('heart rate')
      ),
      ...recoveryData.Weeks_2_4_Days_8_30.filter(item =>
        item.name.toLowerCase().includes('blood pressure')
      ),
    ],
    icon: 'heart',
    color: '#EF4444',
    backgroundColor: '#FEE2E2',
  },
  {
    title: 'Blood oxygen',
    items: [
      ...recoveryData.Immediate_0_24_hours.filter(item =>
        item.name.toLowerCase().includes('oxygen') ||
        item.name.toLowerCase().includes('carbon monoxide')
      ),
      ...recoveryData.Hours_24_72.filter(item =>
        item.name.toLowerCase().includes('oxygen')
      ),
    ],
    icon: 'water',
    color: '#3B82F6',
    backgroundColor: '#DBEAFE',
  },
  {
    title: 'Smell and taste',
    items: [
      ...recoveryData.Hours_24_72.filter(item =>
        item.name.toLowerCase().includes('taste') ||
        item.name.toLowerCase().includes('smell')
      ),
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('taste') ||
        item.name.toLowerCase().includes('smell')
      ),
    ],
    icon: 'restaurant',
    color: '#8B5CF6',
    backgroundColor: '#EDE9FE',
  },
  {
    title: 'Breathing',
    items: [
      ...recoveryData.Immediate_0_24_hours.filter(item =>
        item.name.toLowerCase().includes('lung') ||
        item.name.toLowerCase().includes('airway')
      ),
      ...recoveryData.Hours_24_72.filter(item =>
        item.name.toLowerCase().includes('bronchial') ||
        item.name.toLowerCase().includes('lung') ||
        item.name.toLowerCase().includes('airway')
      ),
      ...recoveryData.Weeks_2_4_Days_8_30.filter(item =>
        item.name.toLowerCase().includes('breathing')
      ),
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('breathing')
      ),
    ],
    icon: 'fitness',
    color: '#06B6D4',
    backgroundColor: '#CFFAFE',
  },
  {
    title: 'Nicotine',
    items: recoveryData.Hours_24_72.filter(item =>
      item.name.toLowerCase().includes('nicotine')
    ),
    icon: 'flask',
    color: '#64748B',
    backgroundColor: '#F1F5F9',
  },
  {
    title: 'Physical dependence',
    items: recoveryData.Hours_24_72.filter(item =>
      item.name.toLowerCase().includes('withdrawal')
    ),
    icon: 'cloud',
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
  },
  {
    title: 'Mental health',
    items: [
      ...recoveryData.Week_1_Days_4_7.filter(item =>
        item.name.toLowerCase().includes('mood')
      ),
      ...recoveryData.Months_4_6.filter(item =>
        item.name.toLowerCase().includes('mental health')
      ),
    ],
    icon: 'leaf',
    color: '#10B981',
    backgroundColor: '#D1FAE5',
  },
  {
    title: 'Skin appearance',
    items: [
      ...recoveryData.Weeks_2_4_Days_8_30.filter(item =>
        item.name.toLowerCase().includes('skin')
      ),
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('skin')
      ),
    ],
    icon: 'person',
    color: '#F59E0B',
    backgroundColor: '#FEF3C7',
  },
  {
    title: 'Insulin resistance',
    items: [
      ...recoveryData.Weeks_2_4_Days_8_30.filter(item =>
        item.name.toLowerCase().includes('insulin')
      ),
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('insulin')
      ),
      ...recoveryData.Months_4_6.filter(item =>
        item.name.toLowerCase().includes('insulin')
      ),
    ],
    icon: 'medical',
    color: '#8B5CF6',
    backgroundColor: '#EDE9FE',
  },
  {
    title: 'Physical fitness',
    items: [
      ...recoveryData.Weeks_2_4_Days_8_30.filter(item =>
        item.name.toLowerCase().includes('exercise')
      ),
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('fitness')
      ),
    ],
    icon: 'barbell',
    color: '#EC4899',
    backgroundColor: '#FCE7F3',
  },
  {
    title: 'Psychological dependence',
    items: [
      ...recoveryData.Weeks_2_4_Days_8_30.filter(item =>
        item.name.toLowerCase().includes('psychological')
      ),
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('psychological')
      ),
    ],
    icon: 'lock-open',
    color: '#A855F7',
    backgroundColor: '#F3E8FF',
  },
  {
    title: 'Lung function',
    items: [
      ...recoveryData.Week_1_Days_4_7.filter(item =>
        item.name.toLowerCase().includes('lung') ||
        item.name.toLowerCase().includes('cilia')
      ),
      ...recoveryData.Weeks_2_4_Days_8_30.filter(item =>
        item.name.toLowerCase().includes('cough')
      ),
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('lung') ||
        item.name.toLowerCase().includes('cough') ||
        item.name.toLowerCase().includes('wheeze') ||
        item.name.toLowerCase().includes('mucus')
      ),
      ...recoveryData.Months_4_6.filter(item =>
        item.name.toLowerCase().includes('lung') ||
        item.name.toLowerCase().includes('cough')
      ),
      ...recoveryData.Months_6_12.filter(item =>
        item.name.toLowerCase().includes('cough') ||
        item.name.toLowerCase().includes('wheeze') ||
        item.name.toLowerCase().includes('bronchitis')
      ),
      ...recoveryData.Year_1_5.filter(item =>
        item.name.toLowerCase().includes('copd')
      ),
      ...recoveryData.Year_5_10.filter(item =>
        item.name.toLowerCase().includes('lung')
      ),
    ],
    icon: 'body',
    color: '#06B6D4',
    backgroundColor: '#CFFAFE',
  },
  {
    title: 'Immune System',
    items: [
      ...recoveryData.Months_2_3_Days_31_90.filter(item =>
        item.name.toLowerCase().includes('immune')
      ),
      ...recoveryData.Months_4_6.filter(item =>
        item.name.toLowerCase().includes('immune')
      ),
      ...recoveryData.Months_6_12.filter(item =>
        item.name.toLowerCase().includes('immune')
      ),
      ...recoveryData.Year_1_5.filter(item =>
        item.name.toLowerCase().includes('immune')
      ),
    ],
    icon: 'shield-checkmark',
    color: '#10B981',
    backgroundColor: '#D1FAE5',
  },
];

// Filter out modules with no items and sort alphabetically
const recoveryModules = allRecoveryModules
  .filter(module => module.items.length > 0)
  .sort((a, b) => a.title.localeCompare(b.title));

// Helper function to parse time to hours
const parseTimeToHours = (timeString: string): number => {
  const lower = timeString.toLowerCase();
  if (lower.includes('minute')) {
    return parseInt(lower) / 60;
  } else if (lower.includes('hour')) {
    return parseInt(lower);
  } else if (lower.includes('day')) {
    return parseInt(lower) * 24;
  } else if (lower.includes('year')) {
    return parseInt(lower) * 365 * 24;
  }
  return 0;
};

// Helper function to calculate progress for a single item
const calculateItemProgress = (item: RecoveryItem, quitDate: Date): number => {
  if (!quitDate) return 0;

  const now = new Date();
  const timeSinceQuit = now.getTime() - quitDate.getTime();
  const daysSinceQuit = timeSinceQuit / (1000 * 60 * 60 * 24);

  const targetTime = parseTimeToHours(item.time);
  const currentTime = daysSinceQuit * 24; // Convert to hours

  return Math.min((currentTime / targetTime) * 100, 100);
};

function RecoveryCard({ module, index, quitDate }: { module: RecoveryModule; index: number; quitDate: Date }) {
  const [expanded, setExpanded] = useState(false);

  // Calculate progress as average of all item progresses
  const calculateProgress = () => {
    if (!quitDate || module.items.length === 0) return 0;

    // Calculate progress for each item and get the average
    const itemProgresses = module.items.map(item => calculateItemProgress(item, quitDate));
    const averageProgress = itemProgresses.reduce((sum, progress) => sum + progress, 0) / itemProgresses.length;

    return averageProgress;
  };

  const progress = calculateProgress();
  const isComplete = progress >= 100;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).duration(400)}
      style={styles.moduleCard}
    >
      <TouchableOpacity
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
        style={styles.moduleHeader}
      >
        <View style={styles.moduleHeaderLeft}>
          <View style={[styles.iconContainer, { backgroundColor: module.backgroundColor }]}>
            <Ionicons name={module.icon as any} size={28} color={module.color} />
          </View>
          <View style={styles.moduleTitleContainer}>
            <Text style={styles.moduleTitle}>{module.title}</Text>
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${progress}%`,
                      backgroundColor: module.color
                    }
                  ]}
                />
              </View>
            </View>
          </View>
        </View>
        <View style={styles.moduleHeaderRight}>
          <Text style={[styles.progressText, isComplete && styles.progressTextBold]}>
            {progress.toFixed(progress >= 10 ? 0 : 1)}%
          </Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={24}
            color={brandColors.textSecondary}
          />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.moduleContent}>
          <Text style={styles.moduleDescription}>
            {module.items[0]?.description || 'Recovery in progress...'}
          </Text>
          {module.items.length > 1 && (
            <View style={styles.itemsList}>
              {module.items.map((item, idx) => {
                const itemProgress = calculateItemProgress(item, quitDate);
                return (
                  <View key={idx} style={styles.timelineItem}>
                    <View style={[styles.timelineDot, { backgroundColor: module.color }]} />
                    <View style={styles.timelineContent}>
                      <View style={styles.timelineHeader}>
                        <Text style={styles.timelineTime}>{item.time}</Text>
                        <Text style={[styles.itemProgressText, itemProgress >= 100 && styles.itemProgressTextBold]}>
                          {itemProgress.toFixed(0)}%
                        </Text>
                      </View>
                      <Text style={styles.timelineName}>{item.name}</Text>
                      <View style={styles.itemProgressBarContainer}>
                        <View style={styles.itemProgressBarBackground}>
                          <View
                            style={[
                              styles.itemProgressBarFill,
                              {
                                width: `${itemProgress}%`,
                                backgroundColor: module.color
                              }
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}
    </Animated.View>
  );
}

export default function RecoveryScreen() {
  const { data: timerData, isLoading } = useTimerStats();

  // Get quit date from timer stats
  // Use currentStreakStart (accounts for relapses) or originalQuitDate as fallback
  const quitDate = timerData?.stats?.currentStreakStart
    ? new Date(timerData.stats.currentStreakStart)
    : timerData?.stats?.originalQuitDate
    ? new Date(timerData.stats.originalQuitDate)
    : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Recovery</Text>
          <Text style={styles.headerSubtitle}>Track your biological healing progress</Text>
        </View>

        {/* Show loading state */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={brandColors.secondary} />
            <Text style={styles.loadingText}>Loading your recovery data...</Text>
          </View>
        )}

        {/* Show message if no quit date */}
        {!isLoading && !quitDate && (
          <View style={styles.emptyContainer}>
            <Ionicons name="timer-outline" size={64} color={brandColors.border} />
            <Text style={styles.emptyTitle}>No Quit Date Set</Text>
            <Text style={styles.emptySubtitle}>
              Your recovery journey will begin once you set your quit date in the onboarding.
            </Text>
          </View>
        )}

        {/* Recovery Modules */}
        {!isLoading && quitDate && recoveryModules.map((module, index) => (
          <RecoveryCard
            key={module.title}
            module={module}
            index={index}
            quitDate={quitDate}
          />
        ))}

        {/* Health Disclaimer Section - only show when we have data */}
        {!isLoading && quitDate && (
        <View style={styles.disclaimerSection}>
          <Text style={styles.disclaimerText}>
            For informational purposes only. Not medical advice. Consult a healthcare professional for personalized smoking cessation guidance.
          </Text>
          <View style={styles.resourcesContainer}>
            <TouchableOpacity
              style={styles.resourceLink}
              onPress={() => WebBrowser.openBrowserAsync('https://www.cdc.gov/tobacco/')}
            >
              <Text style={styles.resourceLinkText}>CDC</Text>
            </TouchableOpacity>
            <Text style={styles.resourceDivider}>•</Text>
            <TouchableOpacity
              style={styles.resourceLink}
              onPress={() => WebBrowser.openBrowserAsync('https://www.who.int/health-topics/tobacco')}
            >
              <Text style={styles.resourceLinkText}>WHO</Text>
            </TouchableOpacity>
            <Text style={styles.resourceDivider}>•</Text>
            <TouchableOpacity
              style={styles.resourceLink}
              onPress={() => WebBrowser.openBrowserAsync('https://smokefree.gov')}
            >
              <Text style={styles.resourceLinkText}>Smokefree.gov</Text>
            </TouchableOpacity>
          </View>
        </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  container: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontFamily: theme.typography.fontFamilyBold,
    fontWeight: '600',
    color: brandColors.text,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  moduleCard: {
    backgroundColor: brandColors.white,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  moduleHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  moduleTitleContainer: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 8,
  },
  progressBarContainer: {
    marginRight: 12,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: brandColors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  moduleHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.textSecondary,
    minWidth: 50,
    textAlign: 'right',
  },
  progressTextBold: {
    color: brandColors.text,
    fontWeight: '700',
  },
  moduleContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: brandColors.border,
  },
  moduleDescription: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  itemsList: {
    gap: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 12,
  },
  timelineContent: {
    flex: 1,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timelineTime: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  timelineName: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    lineHeight: 20,
    marginBottom: 6,
  },
  itemProgressText: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.textSecondary,
  },
  itemProgressTextBold: {
    color: brandColors.text,
    fontWeight: '700',
  },
  itemProgressBarContainer: {
    marginTop: 4,
  },
  itemProgressBarBackground: {
    height: 4,
    backgroundColor: brandColors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  itemProgressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  disclaimerSection: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: brandColors.border,
  },
  disclaimerText: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 12,
  },
  resourcesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  resourceLink: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  resourceLinkText: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    textDecorationLine: 'underline',
  },
  resourceDivider: {
    fontSize: 14,
    color: brandColors.border,
  },
});
