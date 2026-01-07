import React, { useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '@/constants/theme';

const { width } = Dimensions.get('window');

interface MoodSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

const MOOD_LABELS = [
  { value: 1, label: 'Struggling', emoji: '😰' },
  { value: 2, label: 'Difficult', emoji: '😟' },
  { value: 3, label: 'Managing', emoji: '😐' },
  { value: 4, label: 'Good', emoji: '🙂' },
  { value: 5, label: 'Thriving', emoji: '😊' },
];

export function MoodSlider({ value, onChange, min = 1, max = 5, step = 1 }: MoodSliderProps) {
  const lastHapticValueRef = useRef(value);

  const getSliderWidth = () => {
    // Account for container padding
    return width * 0.85 - 40; // Subtract horizontal padding
  };

  const handleSliderChange = (locationX: number) => {
    const sliderWidth = getSliderWidth();
    const percentage = Math.max(0, Math.min(1, locationX / sliderWidth));
    const rawValue = min + percentage * (max - min);

    // Snap to nearest step with magnetic effect
    const snappedValue = Math.round(rawValue / step) * step;
    const clampedValue = Math.max(min, Math.min(max, snappedValue));

    // Only trigger if value changed
    if (clampedValue !== value) {
      onChange(clampedValue);

      // Haptic feedback on every snap
      if (clampedValue !== lastHapticValueRef.current) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        lastHapticValueRef.current = clampedValue;
      }
    }
  };

  const currentMood = MOOD_LABELS.find((m) => m.value === value) || MOOD_LABELS[2];

  return (
    <View style={styles.container}>
      {/* Current Mood Display */}
      <View style={styles.moodDisplay}>
        <Text style={styles.moodEmoji}>{currentMood.emoji}</Text>
        <Text style={styles.moodLabel}>{currentMood.label}</Text>
      </View>

      {/* Slider */}
      <View
        style={styles.sliderContainer}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderMove={(event) => {
          const { locationX } = event.nativeEvent;
          handleSliderChange(locationX);
        }}
        onResponderRelease={(event) => {
          const { locationX } = event.nativeEvent;
          handleSliderChange(locationX);
        }}
        onResponderTerminationRequest={() => false}
      >
        {/* Track */}
        <View style={styles.sliderTrack}>
          {/* Snap Points */}
          {MOOD_LABELS.map((mood) => {
            const position = ((mood.value - min) / (max - min)) * 100;
            const isPassed = mood.value <= value;
            return (
              <View
                key={mood.value}
                style={[
                  styles.snapPoint,
                  {
                    left: `${position}%`,
                    backgroundColor: isPassed ? '#1A2332' : '#9CA3AF',
                  },
                ]}
              />
            );
          })}

          {/* Fill */}
          <View
            style={[
              styles.sliderFill,
              {
                width: `${((value - min) / (max - min)) * 100}%`,
              },
            ]}
          />
        </View>

        {/* Thumb */}
        <View
          style={[
            styles.sliderThumb,
            {
              left: `${((value - min) / (max - min)) * 100}%`,
            },
          ]}
          pointerEvents="none"
        />
      </View>

      {/* Labels */}
      <View style={styles.labelsContainer}>
        {MOOD_LABELS.map((mood) => {
          const position = ((mood.value - min) / (max - min)) * 100;
          return (
            <View
              key={mood.value}
              style={[
                styles.labelItem,
                {
                  left: `${position}%`,
                },
              ]}
            >
              <Text style={[styles.labelEmoji, mood.value === value && styles.labelEmojiActive]}>
                {mood.emoji}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  moodDisplay: {
    alignItems: 'center',
    marginBottom: 16,
  },
  moodEmoji: {
    fontSize: 48,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#1A2332',
  },
  sliderContainer: {
    width: '100%',
    height: 44,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    width: '100%',
    height: 8,
    backgroundColor: '#D1D5DB',
    borderRadius: 4,
    overflow: 'visible',
    position: 'relative',
  },
  snapPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: -6,
    top: -2,
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#1A2332',
    borderRadius: 4,
  },
  sliderThumb: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1A2332',
    marginLeft: -14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  labelsContainer: {
    width: '100%',
    height: 32,
    marginTop: 8,
    position: 'relative',
  },
  labelItem: {
    position: 'absolute',
    alignItems: 'center',
    marginLeft: -16,
  },
  labelEmoji: {
    fontSize: 20,
    opacity: 0.4,
  },
  labelEmojiActive: {
    opacity: 1,
  },
});
