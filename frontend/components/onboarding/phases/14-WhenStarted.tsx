import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { SingleSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const OPTIONS = [
  { id: 'under18', label: 'Under 18' },
  { id: '18-24', label: '18-24' },
  { id: '25-34', label: '25-34' },
  { id: '35-45', label: '35-45' },
  { id: '45+', label: '45+' },
] as const;

// When did you begin smoking?
export const WhenStarted: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const firstName = onboardingData.name?.split(' ')[0] || '';

  const handleSelect = (id: typeof OPTIONS[number]['id']) => {
    updateData({ whenStarted: id });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="listening"
      speechText={`When did you begin smoking, ${firstName}?`}
      animateTyping={false}
    >
      <View style={styles.optionsContainer}>
        {OPTIONS.map((option) => (
          <SingleSelectOption
            key={option.id}
            label={option.label}
            selected={onboardingData.whenStarted === option.id}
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

export default WhenStarted;
