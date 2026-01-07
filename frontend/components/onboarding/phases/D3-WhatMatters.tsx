import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { MultiSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const values = [
  { value: 'health', label: 'Health', emoji: '❤️' },
  { value: 'family', label: 'Family', emoji: '👨‍👩‍👧‍👦' },
  { value: 'money', label: 'Money', emoji: '💰' },
  { value: 'freedom', label: 'Freedom', emoji: '🕊️' },
  { value: 'appearance', label: 'Appearance', emoji: '✨' },
];

export const D3WhatMatters: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string[]>(onboardingData.values || []);

  useEffect(() => {
    updateData({ values: selected });
  }, [selected]);

  const toggleValue = (value: string) => {
    setSelected((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      title="What matters most to you?"
      subtitle="Choose what you're protecting."
      textAlign="left"
      topPadding={30}
    >
      <View style={styles.optionsContainer}>
        {values.map((item, index) => (
          <Animated.View
            key={item.value}
            entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
          >
            <MultiSelectOption
              label={item.label}
              emoji={item.emoji}
              selected={selected.includes(item.value)}
              onToggle={() => toggleValue(item.value)}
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
