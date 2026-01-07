import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { SingleSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const smokeOptions = [
  { value: 'cigarettes', label: 'Cigarettes', emoji: '🚬' },
  { value: 'vapes', label: 'Vapes', emoji: '💨' },
  { value: 'weed', label: 'Weed', emoji: '🌿' },
  { value: 'e-cigarettes', label: 'E-cigarettes', emoji: '🔋' }, // changed emoji for e-cigs
  { value: 'other', label: 'Other', emoji: '❓' },
];

export const B2WhatYouSmoke: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string>(onboardingData.smokeType || '');

  useEffect(() => {
    if (selected) {
      updateData({ smokeType: selected });
    }
  }, [selected]);

  const selectOption = (value: string) => {
    setSelected(value);
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      topPadding={30}
      title="What do you smoke?"
      subtitle="Select what you want to quit."
      textAlign="left"
    >
      <View style={styles.optionsContainer}>
        {smokeOptions.map((option, index) => (
          <Animated.View
            key={option.value}
            entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
          >
            <SingleSelectOption
              label={option.label}
              emoji={option.emoji}
              selected={selected === option.value}
              onSelect={() => selectOption(option.value)}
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
