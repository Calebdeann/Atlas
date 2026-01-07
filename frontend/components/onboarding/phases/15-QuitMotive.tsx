import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { MultiSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const OPTIONS = [
  { id: 'health', label: 'Health Concerns', emoji: '🏥' },
  { id: 'family', label: 'Family & Loved Ones', emoji: '👨‍👩‍👧‍👦' },
  { id: 'financial', label: 'Financial Reasons', emoji: '💰' },
  { id: 'selfimprovement', label: 'Self Improvement', emoji: '🌟' },
  { id: 'other', label: 'Other', emoji: '✨' },
];

// What is your motive for quitting smoking?
export const QuitMotive: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const selectedMotives = onboardingData.quitMotives || [];

  const handleToggle = (id: string) => {
    const newMotives = selectedMotives.includes(id)
      ? selectedMotives.filter((m) => m !== id)
      : [...selectedMotives, id];
    updateData({ quitMotives: newMotives });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="nodding"
      speechText="What is your motivation forr quitting smoking?"
      animateTyping={false}
    >
      <View style={styles.optionsContainer}>
        {OPTIONS.map((option) => (
          <MultiSelectOption
            key={option.id}
            label={option.label}
            emoji={option.emoji}
            selected={selectedMotives.includes(option.id)}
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

export default QuitMotive;
