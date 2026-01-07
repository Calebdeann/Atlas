import React, { useState, useCallback } from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import SafeAreaView from '@/components/SafeAreaView';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme, brandColors } from '@/constants/theme';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useModules } from '@/hooks/useModules';
import { useTimerStats } from '@/hooks/useTimer';
import { ModuleWithProgress, LessonSummary } from '@/lib/api';
import { CheckInPanel } from '@/components/CheckInPanel';
import { useTodayCheckIn } from '@/hooks/useCheckIn';

// Helper to get darker shade of color for icon
function getDarkerShade(hex: string): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, ((num >> 16) & 0xff) - 60);
  const g = Math.max(0, ((num >> 8) & 0xff) - 60);
  const b = Math.max(0, (num & 0xff) - 60);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const { resetOnboarding } = useOnboarding();
  const { data, isLoading, error, refetch } = useModules();
  const { data: timerData, refetch: refetchTimer } = useTimerStats();
  const { data: checkInData, refetch: refetchCheckIn } = useTodayCheckIn();
  const [refreshing, setRefreshing] = useState(false);
  const [checkInPanelVisible, setCheckInPanelVisible] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchTimer(), refetchCheckIn()]);
    setRefreshing(false);
  }, [refetch, refetchTimer, refetchCheckIn]);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);

  const daysSmokeFree = timerData?.stats?.days ?? 0;

  const handleResetOnboarding = () => {
    Alert.alert(
      'Reset Onboarding',
      'Are you sure you want to reset the onboarding flow? This will clear all your progress.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetOnboarding();
            Alert.alert('Success', 'Onboarding has been reset. Restart the app to start over.');
          },
        },
      ]
    );
  };

  const handleModulePress = (module: ModuleWithProgress) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // If preparation not complete and this isn't prep module, show message
    if (!data?.preparationComplete && module.order > 0) {
      Alert.alert('Complete Preparation First', 'You need to complete the Preparation Exercise before accessing other modules.');
      return;
    }

    // Toggle expansion
    setExpandedModuleId(expandedModuleId === module.id ? null : module.id);
  };

  const handleLessonPress = (module: ModuleWithProgress, lesson: LessonSummary, lessonIndex: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Check if previous lessons are completed
    const previousLessonsCompleted = module.lessons
      .slice(0, lessonIndex)
      .every((l) => l.completed);

    if (!previousLessonsCompleted) {
      Alert.alert('Complete Previous Lessons', 'You need to complete the previous lessons first.');
      return;
    }

    // Navigate to lesson screen
    router.push({
      pathname: '/lesson/[moduleId]/[lessonId]',
      params: { moduleId: module.id, lessonId: lesson.id },
    });
  };

  const isLessonLocked = (module: ModuleWithProgress, lessonIndex: number): boolean => {
    if (lessonIndex === 0) return false;
    return !module.lessons.slice(0, lessonIndex).every((l) => l.completed);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
          style={styles.container}
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={brandColors.primary} />
          }
        >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person-circle-outline" size={32} color={brandColors.text} />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.dayText}>Day {daysSmokeFree}</Text>
          </View>
        </View>

        {/* Tracking Card */}
        <View style={styles.trackingCard}>
          <View style={styles.trackingHeader}>
            <View>
              <Text style={styles.trackingTitle}>
                {checkInData?.checkIn ? "Today's Check-In" : 'Ready to Check In?'}
              </Text>
              <Text style={styles.trackingSubtitle}>
                {checkInData?.checkIn
                  ? 'Review or update how you\'re feeling'
                  : 'Log how you\'re feeling and\nwhat happened today.'}
              </Text>
            </View>
          </View>

          {checkInData?.checkIn ? (
            <View>
              <View style={styles.summaryDivider} />

              <View style={styles.summaryRow}>
                <View style={styles.summaryLabelRow}>
                  <Text style={styles.summaryEmoji}>
                    {['', '😰', '😟', '😐', '🙂', '😊'][parseInt(checkInData.checkIn.mood)] || '😐'}
                  </Text>
                  <Text style={styles.summaryLabel}>Mood</Text>
                </View>
                <Text style={styles.summaryValue}>
                  {['', 'Struggling', 'Difficult', 'Managing', 'Good', 'Thriving'][
                    parseInt(checkInData.checkIn.mood)
                  ] || 'N/A'}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <View style={styles.summaryLabelRow}>
                  <View
                    style={[
                      styles.cravingIndicator,
                      {
                        backgroundColor:
                          ['#22C55E', '#84CC16', '#EAB308', '#F59E0B', '#F97316', '#EF4444'][
                            checkInData.checkIn.cravings
                          ] || '#F3F4F6',
                      },
                    ]}
                  />
                  <Text style={styles.summaryLabel}>Cravings</Text>
                </View>
                <Text style={styles.summaryValue}>
                  {checkInData.checkIn.cravings === 0
                    ? 'None'
                    : `Level ${checkInData.checkIn.cravings}/5`}
                </Text>
              </View>

              {checkInData.checkIn.activities?.length > 0 && (
                <View style={[styles.summaryRow, { marginBottom: 0 }]}>
                  <Text style={styles.summaryLabel}>Feelings</Text>
                  <View style={styles.feelingsList}>
                    {checkInData.checkIn.activities.slice(0, 3).map((feeling: string) => (
                      <View key={feeling} style={styles.feelingTag}>
                        <Text style={styles.feelingTagText}>
                          {feeling.charAt(0).toUpperCase() + feeling.slice(1)}
                        </Text>
                      </View>
                    ))}
                    {checkInData.checkIn.activities.length > 3 && (
                      <Text style={styles.moreText}>+{checkInData.checkIn.activities.length - 3}</Text>
                    )}
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={styles.updateButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setCheckInPanelVisible(true);
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="create-outline" size={18} color={brandColors.text} />
                <Text style={styles.updateButtonText}>Update</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.checkInButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setCheckInPanelVisible(true);
              }}
            >
              <Text style={styles.checkInButtonText}>Check in</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Modules Section */}
        <View style={styles.modulesSection}>
          <View style={styles.modulesSectionHeader}>
            <Text style={styles.modulesSectionTitle}>Modules</Text>
          </View>

          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={brandColors.primary} />
            </View>
          )}

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Failed to load modules</Text>
            </View>
          )}

          {data?.modules.map((module) => {
            const isExpanded = expandedModuleId === module.id;
            const isLocked = !data.preparationComplete && module.order > 0;

            return (
              <View key={module.id}>
                {/* Module Card */}
                <TouchableOpacity
                  style={[styles.moduleCard, isLocked && styles.moduleCardLocked]}
                  onPress={() => handleModulePress(module)}
                  disabled={isLocked}
                >
                  <View style={[styles.moduleIcon, { backgroundColor: module.color }]}>
                    <Ionicons
                      name={module.icon as any}
                      size={28}
                      color={getDarkerShade(module.color)}
                    />
                  </View>
                  <View style={styles.moduleContent}>
                    <Text style={styles.moduleTitle}>{module.name}</Text>
                    <Text style={styles.moduleSubtitle}>
                      {module.isComplete
                        ? 'Completed'
                        : `${module.completedLessons}/${module.totalLessons} lessons`}
                    </Text>
                  </View>
                  {isLocked ? (
                    <View style={styles.lockBadge}>
                      <Ionicons name="lock-closed" size={16} color={brandColors.textSecondary} />
                    </View>
                  ) : (
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={24}
                      color={brandColors.text}
                    />
                  )}
                </TouchableOpacity>

                {/* Expanded Lessons */}
                {isExpanded && (
                  <View style={styles.lessonsContainer}>
                    {module.lessons.map((lesson, index) => {
                      const locked = isLessonLocked(module, index);
                      return (
                        <TouchableOpacity
                          key={lesson.id}
                          style={[styles.lessonCard, locked && styles.lessonCardLocked]}
                          onPress={() => handleLessonPress(module, lesson, index)}
                          disabled={locked}
                        >
                          <View style={styles.lessonStatus}>
                            {lesson.completed ? (
                              <Ionicons name="checkmark-circle" size={24} color={brandColors.secondary} />
                            ) : locked ? (
                              <Ionicons name="lock-closed" size={20} color={brandColors.textSecondary} />
                            ) : (
                              <View style={styles.lessonStatusEmpty} />
                            )}
                          </View>
                          <View style={styles.lessonContent}>
                            <Text style={[styles.lessonTitle, locked && styles.lessonTitleLocked]}>
                              {lesson.title}
                            </Text>
                            <Text style={styles.lessonSubtitle}>{lesson.subheading}</Text>
                          </View>
                          {!locked && (
                            <Ionicons name="chevron-forward" size={20} color={brandColors.textSecondary} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Check-In Panel */}
      <CheckInPanel
        visible={checkInPanelVisible}
        onClose={() => setCheckInPanelVisible(false)}
        existingCheckIn={checkInData?.checkIn}
      />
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    marginRight: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  dayText: {
    fontSize: 24,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  trackingCard: {
    backgroundColor: brandColors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  trackingHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  avatarSmall: {
    marginRight: 12,
  },
  trackingTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    fontWeight: 500,
    marginBottom: 4,
  },
  trackingSubtitle: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    lineHeight: 20,
  },
  checkInButton: {
    backgroundColor: brandColors.primary,
    borderWidth: 3,
    borderColor: brandColors.borderDark,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: brandColors.borderDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  checkInButtonText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.white,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  modulesSection: {
    marginBottom: 24,
  },
  modulesSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modulesSectionTitle: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    fontWeight: '600',
    color: brandColors.text,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  errorContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.common.error,
  },
  moduleCard: {
    backgroundColor: brandColors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  moduleCardLocked: {
    opacity: 0.6,
  },
  moduleIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  moduleContent: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 4,
  },
  moduleSubtitle: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  lockBadge: {
    padding: 8,
  },
  lessonsContainer: {
    marginLeft: 20,
    marginBottom: 12,
    borderLeftWidth: 2,
    borderLeftColor: brandColors.border,
    paddingLeft: 16,
  },
  lessonCard: {
    backgroundColor: brandColors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  lessonCardLocked: {
    opacity: 0.5,
  },
  lessonStatus: {
    width: 28,
    marginRight: 12,
    alignItems: 'center',
  },
  lessonStatusEmpty: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  lessonContent: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 2,
  },
  lessonTitleLocked: {
    color: '#9CA3AF',
  },
  lessonSubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: brandColors.border,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryEmoji: {
    fontSize: 20,
  },
  summaryLabel: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyMedium,
    fontWeight: '500',
    color: brandColors.textSecondary,
  },
  summaryValue: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    fontWeight: '600',
    color: brandColors.text,
  },
  cravingIndicator: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  feelingsList: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
    justifyContent: 'flex-end',
  },
  feelingTag: {
    backgroundColor: brandColors.background,
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  feelingTagText: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilySemiBold,
    fontWeight: '600',
    color: brandColors.text,
  },
  moreText: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilySemiBold,
    fontWeight: '600',
    color: brandColors.textSecondary,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brandColors.white,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 6,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  updateButtonText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
});
