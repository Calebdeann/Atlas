import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { SingleSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const ageRanges = [
  { value: 'under-15', label: 'Under 15', emoji: '🎮' },
  { value: '15-18', label: '15-18', emoji: '🎓' },
  { value: '19-25', label: '19-25', emoji: '🎉' },
  { value: '26-35', label: '26-35', emoji: '💼' },
  { value: '36-45', label: '36-45', emoji: '🏠' },
  { value: 'over-45', label: 'Over 45', emoji: '⌛' },
];

export const C5WhenBegin: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string>(onboardingData.ageStarted || '');

  useEffect(() => {
    updateData({ ageStarted: selected });
  }, [selected]);

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      topPadding={30}
      title="When did you begin smoking?"
      subtitle="How old were you when it took hold?"
      textAlign="left"
    >
      <View style={styles.optionsContainer}>
        {ageRanges.map((range, index) => (
          <Animated.View
            key={range.value}
            entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
          >
            <SingleSelectOption
              label={range.label}
              emoji={range.emoji}
              selected={selected === range.value}
              onSelect={() => setSelected(range.value)}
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
