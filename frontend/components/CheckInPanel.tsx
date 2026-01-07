import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  Text,
  Platform,
  Animated,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { theme, brandColors } from '@/constants/theme';
import { MoodSlider } from './MoodSlider';
import { useCreateCheckIn, useTodayCheckIn } from '@/hooks/useCheckIn';
import { mixpanelService } from '@/services/mixpanel';

const PANEL_OFFSET = 24;
const FADE_DURATION = 150;

const FEELINGS = [
  { id: 'cravings', label: 'Cravings', icon: 'flame' },
  { id: 'stress', label: 'Stressed', icon: 'thunderstorm' },
  { id: 'anxious', label: 'Anxious', icon: 'alert-circle' },
  { id: 'proud', label: 'Proud', icon: 'trophy' },
  { id: 'energetic', label: 'Energetic', icon: 'flash' },
  { id: 'calm', label: 'Calm', icon: 'leaf' },
  { id: 'social', label: 'Social', icon: 'people' },
  { id: 'focused', label: 'Focused', icon: 'eye' },
];

interface CheckInPanelProps {
  visible: boolean;
  onClose: () => void;
  bottomOffset?: number;
  existingCheckIn?: any; // From API
}

export function CheckInPanel({ visible, onClose, bottomOffset, existingCheckIn }: CheckInPanelProps) {
  const offset = bottomOffset ?? (Platform.OS === 'ios' ? 0 : 64);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Form state
  const [mood, setMood] = useState(existingCheckIn?.mood ? parseInt(existingCheckIn.mood) : 3);
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>(existingCheckIn?.activities || []);
  const [cravingsLevel, setCravingsLevel] = useState(existingCheckIn?.cravings || 0);

  const { mutate: createCheckIn, isPending } = useCreateCheckIn();

  // Reset form when existing check-in changes
  useEffect(() => {
    if (existingCheckIn) {
      setMood(existingCheckIn.mood ? parseInt(existingCheckIn.mood) : 3);
      setSelectedFeelings(existingCheckIn.activities || []);
      setCravingsLevel(existingCheckIn.cravings || 0);
    } else {
      setMood(3);
      setSelectedFeelings([]);
      setCravingsLevel(0);
    }
  }, [existingCheckIn]);

  // Fade in animation
  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: FADE_DURATION,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, fadeAnim]);

  const toggleFeeling = (feelingId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFeelings((prev) =>
      prev.includes(feelingId) ? prev.filter((id) => id !== feelingId) : [...prev, feelingId]
    );
  };

  const handleSubmit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    createCheckIn(
      {
        mood: mood.toString(),
        cravings: cravingsLevel,
        activities: selectedFeelings,
      },
      {
        onSuccess: () => {
          mixpanelService.trackCheckInCompleted(mood, cravingsLevel, 0);
          onClose();
        },
      }
    );
  };

  if (!visible) return null;

  return (
    <>
      {/* Overlay */}
      <Animated.View
        style={[styles.overlay, { bottom: offset, opacity: fadeAnim }]}
        pointerEvents="auto"
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onClose();
          }}
        />
      </Animated.View>

      {/* Panel Content */}
      <Animated.View style={[styles.panelContent, { bottom: offset + PANEL_OFFSET, opacity: fadeAnim }]}>
        {/* Close Button */}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onClose();
          }}
        >
          <Ionicons name="close" size={24} color={brandColors.textSecondary} />
        </TouchableOpacity>

        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Daily Check-In</Text>
            <Text style={styles.subtitle}>How are you feeling today?</Text>
          </View>

          {/* Mood Slider */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Overall Mood</Text>
            <MoodSlider value={mood} onChange={setMood} />
          </View>

          {/* Feelings Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What are you experiencing?</Text>
            <View style={styles.feelingsGrid}>
              {FEELINGS.map((feeling) => {
                const isSelected = selectedFeelings.includes(feeling.id);
                return (
                  <TouchableOpacity
                    key={feeling.id}
                    style={[styles.feelingChip, isSelected && styles.feelingChipActive]}
                    onPress={() => toggleFeeling(feeling.id)}
                  >
                    <Ionicons
                      name={feeling.icon as any}
                      size={20}
                      color={isSelected ? brandColors.white : brandColors.textSecondary}
                    />
                    <Text style={[styles.feelingLabel, isSelected && styles.feelingLabelActive]}>
                      {feeling.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Cravings Level */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cravings Today</Text>
            <View style={styles.cravingsContainer}>
              {[0, 1, 2, 3, 4, 5].map((level) => {
                const isActive = level <= cravingsLevel;
                // Gradient: green -> yellow -> orange -> red
                const gradientColors = ['#22C55E', '#84CC16', '#EAB308', '#F59E0B', '#F97316', '#EF4444'];
                const bgColor = isActive ? gradientColors[level] : '#F3F4F6';

                return (
                  <TouchableOpacity
                    key={level}
                    style={[styles.cravingLevel, isActive && { backgroundColor: bgColor }]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setCravingsLevel(level);
                    }}
                  >
                    <Text style={[styles.cravingNumber, isActive && styles.cravingNumberActive]}>
                      {level}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.cravingsLabels}>
              <Text style={styles.cravingsLabel}>None</Text>
              <Text style={styles.cravingsLabel}>Intense</Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, isPending && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color={brandColors.white} />
            ) : (
              <Text style={styles.submitButtonText}>
                {existingCheckIn ? 'Update Check-In' : 'Submit Check-In'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 50,
  },
  panelContent: {
    position: 'absolute',
    left: 10,
    right: 10,
    maxHeight: '75%',
    backgroundColor: brandColors.white,
    borderRadius: 20,
    padding: 20,
    zIndex: 60,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: brandColors.background,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 70,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 10,
  },
  feelingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  feelingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: brandColors.white,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 4,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  feelingChipActive: {
    backgroundColor: brandColors.primary,
    borderColor: brandColors.borderDark,
  },
  feelingLabel: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
  },
  feelingLabelActive: {
    color: brandColors.white,
  },
  cravingsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  cravingLevel: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: brandColors.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  cravingNumber: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.textSecondary,
  },
  cravingNumberActive: {
    color: brandColors.white,
  },
  cravingsLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  cravingsLabel: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  submitButton: {
    backgroundColor: brandColors.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    borderWidth: 3,
    borderColor: brandColors.borderDark,
    shadowColor: brandColors.borderDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.white,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
