import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { SingleSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const OPTIONS = [
  { id: 'instagram', label: 'Instagram', emoji: '📸' },
  { id: 'tiktok', label: 'TikTok', emoji: '🎵' },
  { id: 'appstore', label: 'App Store', emoji: '📱' },
  { id: 'friend', label: 'Friend / Family', emoji: '👥' },
  { id: 'other', label: 'Other', emoji: '🔍' },
] as const;

// How did you hear about Smokeless?
export const HowHeard: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();

  const handleSelect = (id: typeof OPTIONS[number]['id']) => {
    updateData({ acquisitionSource: id });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="thinking"
      speechText="How did you hear about Smokeless?"
      animateTyping={false}
    >
      <View style={styles.optionsContainer}>
        {OPTIONS.map((option) => (
          <SingleSelectOption
            key={option.id}
            label={option.label}
            emoji={option.emoji}
            selected={onboardingData.acquisitionSource === option.id}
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

export default HowHeard;
