import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { MultiSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const OPTIONS = [
  { id: 'cravings', label: 'Resisting cravings', emoji: '🔥' },
  { id: 'stress', label: 'Managing stress', emoji: '😰' },
  { id: 'social', label: 'Social pressure', emoji: '👥' },
  { id: 'boredom', label: 'Fighting boredom', emoji: '😑' },
  { id: 'weight', label: 'Weight gain', emoji: '⚖️' },
  { id: 'mood', label: 'Mood swings', emoji: '🎭' },
];

// What do you think you will find the hardest about quitting?
export const HardestPart: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const selected = onboardingData.hardestPart || [];

  const handleToggle = (id: string) => {
    const newSelected = selected.includes(id)
      ? selected.filter((s) => s !== id)
      : [...selected, id];
    updateData({ hardestPart: newSelected });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="listening"
      speechText="What do you think you will find the hardest about quitting?"
      animateTyping={false}
    >
      <View style={styles.optionsContainer}>
        {OPTIONS.map((option) => (
          <MultiSelectOption
            key={option.id}
            label={option.label}
            emoji={option.emoji}
            selected={selected.includes(option.id)}
            onToggle={() => handleToggle(option.id)}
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

export default HardestPart;
