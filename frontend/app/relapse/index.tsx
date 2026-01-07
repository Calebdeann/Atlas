import React, { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import SafeAreaView from '@/components/SafeAreaView';
import { theme, brandColors } from '@/constants/theme';
import { SmokelessCard, CARD_GRADIENTS, SmokelessCardData } from '@/components/onboarding/SmokelessCard';
import { useTimerStats } from '@/hooks/useTimer';
import { logRelapse } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TOTAL_STEPS = 4;

// Options for each question
const TIMING_OPTIONS = [
  { id: 'just_now', label: 'Just now', icon: 'time-outline' },
  { id: 'few_minutes', label: 'A few minutes ago', icon: 'timer-outline' },
  { id: 'hour_ago', label: 'About an hour ago', icon: 'hourglass-outline' },
  { id: 'few_hours', label: 'A few hours ago', icon: 'today-outline' },
  { id: 'yesterday', label: 'Yesterday', icon: 'calendar-outline' },
  { id: 'days_ago', label: 'Days ago', icon: 'calendar-clear-outline' },
];

const REASON_OPTIONS = [
  { id: 'stress', label: 'Stress', icon: 'flash-outline' },
  { id: 'social', label: 'Social situation', icon: 'people-outline' },
  { id: 'boredom', label: 'Boredom', icon: 'bed-outline' },
  { id: 'alcohol', label: 'Alcohol', icon: 'wine-outline' },
  { id: 'craving', label: 'Intense craving', icon: 'flame-outline' },
  { id: 'habit', label: 'Force of habit', icon: 'refresh-outline' },
  { id: 'emotion', label: 'Strong emotions', icon: 'heart-outline' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-outline' },
];

const HELP_OPTIONS = [
  { id: 'yes', label: 'Yes, I did', icon: 'checkmark-circle-outline' },
  { id: 'no', label: 'No, I didn\'t', icon: 'close-circle-outline' },
  { id: 'forgot', label: 'I forgot about it', icon: 'help-circle-outline' },
];

export default function RelapseScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: timerData } = useTimerStats();
  const scrollViewRef = useRef<ScrollView>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedTiming, setSelectedTiming] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [askedForHelp, setAskedForHelp] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewStartTime, setPreviewStartTime] = useState<Date | null>(null);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Get profile data for card preview
  const profileName = timerData?.stats ? 'You' : 'User';

  // Create preview card data showing reset state - use previewStartTime when on last step
  const previewCardData: SmokelessCardData = useMemo(() => ({
    name: profileName,
    quitDate: previewStartTime || new Date(),
    yearsReclaimed: 0,
    achievementCount: 0,
    gradientColors: CARD_GRADIENTS.silver,
    textureVariant: 1,
  }), [profileName, previewStartTime]);

  const goToStep = (step: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Set preview start time when entering the last step for the first time
    if (step === TOTAL_STEPS - 1 && !previewStartTime) {
      setPreviewStartTime(new Date());
    }

    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => setCurrentStep(step), 150);
  };

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS - 1) {
      goToStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleConfirmRelapse = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

    try {
      await logRelapse({
        relapseData: {
          timingAgo: selectedTiming,
          reason: selectedReason,
          askedForHelp: askedForHelp === 'yes',
        },
      });

      // Invalidate timer stats to refresh
      await queryClient.invalidateQueries({ queryKey: ['timerStats'] });

      router.back();
    } catch (error) {
      console.error('Failed to log relapse:', error);
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return !!selectedTiming;
      case 1: return !!selectedReason;
      case 2: return !!askedForHelp;
      case 3: return true;
      default: return false;
    }
  };

  const renderOptionGrid = (
    options: { id: string; label: string; icon: string }[],
    selected: string | null,
    onSelect: (id: string) => void
  ) => (
    <View style={styles.optionsGrid}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={[
            styles.optionCard,
            selected === option.id && styles.optionCardSelected,
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onSelect(option.id);
          }}
        >
          <Ionicons
            name={option.icon as any}
            size={28}
            color={selected === option.id ? brandColors.white : brandColors.text}
          />
          <Text
            style={[
              styles.optionLabel,
              selected === option.id && styles.optionLabelSelected,
            ]}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>When did it happen?</Text>
            <Text style={styles.stepSubtitle}>
              This helps us understand your patterns
            </Text>
            {renderOptionGrid(TIMING_OPTIONS, selectedTiming, setSelectedTiming)}
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What triggered it?</Text>
            <Text style={styles.stepSubtitle}>
              Understanding triggers helps prevent future relapses
            </Text>
            {renderOptionGrid(REASON_OPTIONS, selectedReason, setSelectedReason)}
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Did you ask for help?</Text>
            <Text style={styles.stepSubtitle}>
              Did you talk to the AI therapist before smoking?
            </Text>
            {renderOptionGrid(HELP_OPTIONS, askedForHelp, setAskedForHelp)}
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Your timer will reset</Text>
            <Text style={styles.stepSubtitle}>
              This is what your card will look like after confirming
            </Text>

            <View style={styles.cardPreviewContainer}>
              <SmokelessCard data={previewCardData} width={SCREEN_WIDTH * 0.75} />
            </View>

            <Text style={styles.encouragementText}>
              Every quit attempt teaches you something. You've got this.
            </Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Header */}
      <View style={styles.header}>
        {currentStep > 0 ? (
          <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
            <Ionicons name="chevron-back" size={28} color={brandColors.text} />
          </TouchableOpacity>
        ) : (
          <View style={styles.headerButton} />
        )}
        <Text style={styles.headerTitle}>Log Relapse</Text>
        <TouchableOpacity onPress={handleClose} style={styles.headerButton}>
          <Ionicons name="close" size={28} color={brandColors.text} />
        </TouchableOpacity>
      </View>

      {/* Progress indicators */}
      <View style={styles.progressContainer}>
        {Array.from({ length: TOTAL_STEPS }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              index === currentStep && styles.progressDotActive,
              index < currentStep && styles.progressDotCompleted,
            ]}
          />
        ))}
      </View>

      {/* Content */}
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>
      </Animated.View>

      {/* Footer button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.nextButton,
            !canProceed() && styles.nextButtonDisabled,
            currentStep === TOTAL_STEPS - 1 && styles.confirmButton,
          ]}
          onPress={currentStep === TOTAL_STEPS - 1 ? handleConfirmRelapse : handleNext}
          disabled={!canProceed() || isSubmitting}
        >
          <Text
            style={[
              styles.nextButtonText,
              currentStep === TOTAL_STEPS - 1 && styles.confirmButtonText,
            ]}
          >
            {isSubmitting
              ? 'Saving...'
              : currentStep === TOTAL_STEPS - 1
              ? 'Confirm Relapse'
              : 'Continue'}
          </Text>
          {currentStep < TOTAL_STEPS - 1 && (
            <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  headerButton: {
    padding: 8,
    width: 44,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 10,
    paddingBottom: 20,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: brandColors.border,
  },
  progressDotActive: {
    backgroundColor: brandColors.primary,
  },
  progressDotCompleted: {
    backgroundColor: brandColors.primary,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  optionCard: {
    width: (SCREEN_WIDTH - 64) / 2,
    backgroundColor: brandColors.white,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  optionCardSelected: {
    backgroundColor: brandColors.primary,
    borderColor: brandColors.borderDark,
  },
  optionLabel: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.text,
    textAlign: 'center',
  },
  optionLabelSelected: {
    color: brandColors.white,
  },
  cardPreviewContainer: {
    alignItems: 'center',
    marginVertical: 24,
  },
  encouragementText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: brandColors.border,
    backgroundColor: brandColors.background,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: brandColors.primary,
    borderRadius: 16,
    gap: 8,
    borderWidth: 2,
    borderColor: brandColors.borderDark,
    shadowColor: brandColors.borderDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  nextButtonDisabled: {
    backgroundColor: brandColors.border,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
  },
  nextButtonText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.white,
  },
  confirmButton: {
    backgroundColor: '#E85555',
    borderColor: '#B33E3E',
    shadowColor: '#B33E3E',
  },
  confirmButtonText: {
    color: brandColors.white,
  },
});
