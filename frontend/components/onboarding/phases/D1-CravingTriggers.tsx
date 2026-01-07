import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { MultiSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const triggers = [
  { value: 'stress', label: "When I'm stressed", emoji: '😓' },
  { value: 'coffee', label: 'Coffee', emoji: '☕' },
  { value: 'alcohol', label: 'Alcohol', emoji: '🍺' },
  { value: 'driving', label: 'Driving', emoji: '🚗' },
  { value: 'meals', label: 'After Meals', emoji: '🍽️' },
  { value: 'social', label: 'Social Events', emoji: '🎉' },
];

export const D1CravingTriggers: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string[]>(
    onboardingData.cravingTriggers || []
  );

  useEffect(() => {
    updateData({ cravingTriggers: selected });
  }, [selected]);

  const toggleTrigger = (value: string) => {
    setSelected((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      title="When does it hit hardest?"
      subtitle="When are you most likely to light a cigarette?"
      textAlign="left"
      topPadding={30}
    >
      <View style={styles.optionsContainer}>
        {triggers.map((trigger, index) => (
          <Animated.View
            key={trigger.value}
            entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
          >
            <MultiSelectOption
              label={trigger.label}
              emoji={trigger.emoji}
              selected={selected.includes(trigger.value)}
              onToggle={() => toggleTrigger(trigger.value)}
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
