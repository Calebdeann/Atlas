import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { SingleSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const OPTIONS = [
  { id: 'cigarettes', label: 'Cigarettes', emoji: '🚬' },
  { id: 'vaping', label: 'Vaping', emoji: '💨' },
  { id: 'weed', label: 'Weed', emoji: '🌿' },
  { id: 'other', label: 'Other', emoji: '❓' },
] as const;

// What are you trying to quit?
export const WhatToQuit: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();

  const handleSelect = (id: typeof OPTIONS[number]['id']) => {
    updateData({ quitType: id });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="listening"
      speechText="What are you trying to quit?"
      animateTyping={false}
    >
      <View style={styles.optionsContainer}>
        {OPTIONS.map((option) => (
          <SingleSelectOption
            key={option.id}
            label={option.label}
            emoji={option.emoji}
            selected={onboardingData.quitType === option.id}
            onSelect={() => handleSelect(option.id)}
          />
        ))}
      </View>
    </LesslyPhaseTemplate>
  );
};

const styles = StyleSheet.create({
  optionsContainer: {
    marginTop: theme.spacing.md,
  },
});

export default WhatToQuit;
