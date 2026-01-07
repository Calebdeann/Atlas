import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { MultiSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const emotions = [
  { value: 'stress', label: 'Stress', emoji: '⚡' },
  { value: 'loneliness', label: 'Loneliness', emoji: '😔' },
  { value: 'anger', label: 'Anger', emoji: '😤' },
  { value: 'boredom', label: 'Boredom', emoji: '😑' },
  { value: 'fear', label: 'Fear', emoji: '😨' },
  { value: 'other', label: 'Other', emoji: '💭' },
];

export const C7RunningFrom: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string[]>(
    onboardingData.runningFrom || []
  );

  useEffect(() => {
    updateData({ runningFrom: selected });
  }, [selected]);

  const toggleEmotion = (value: string) => {
    setSelected((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      title="What are you running from?"
      subtitle="You don't smoke for fun. You smoke to escape something."
      topPadding={30}
      textAlign="left"
    >
      <View style={styles.optionsContainer}>
        {emotions.map((emotion, index) => (
          <Animated.View
            key={emotion.value}
            entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
          >
            <MultiSelectOption
              label={emotion.label}
              emoji={emotion.emoji}
              selected={selected.includes(emotion.value)}
              onToggle={() => toggleEmotion(emotion.value)}
            />
          </Animated.View>
        ))}
      </View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  optionsContainer: {
    marginTop: 0,
  },
});
