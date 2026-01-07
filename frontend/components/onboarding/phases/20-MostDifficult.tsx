import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { MultiSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const OPTIONS = [
  { id: 'cravings', label: 'Intense cravings', emoji: '🔥' },
  { id: 'stress', label: 'Stress management', emoji: '😰' },
  { id: 'social', label: 'Social situations', emoji: '🍻' },
  { id: 'habits', label: 'Breaking habits', emoji: '🔄' },
  { id: 'withdrawal', label: 'Withdrawal symptoms', emoji: '😵' },
  { id: 'motivation', label: 'Staying motivated', emoji: '📉' },
];

// What did you find the most difficult? (Only shown if triedBefore = true)
export const MostDifficult: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const selected = onboardingData.mostDifficult || [];

  const handleToggle = (id: string) => {
    const newSelected = selected.includes(id)
      ? selected.filter((s) => s !== id)
      : [...selected, id];
    updateData({ mostDifficult: newSelected });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="nodding"
      speechText="What did you find the most difficult?"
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

export default MostDifficult;
