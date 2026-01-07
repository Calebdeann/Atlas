import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { SingleSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

// Have you tried to quit smoking in the past?
export const TriedBefore: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();

  const handleSelect = (value: boolean) => {
    updateData({ triedBefore: value });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="supportive"
      speechText="Have you tried to quit smoking in the past?"
      animateTyping={false}
    >
      <View style={styles.optionsContainer}>
        <SingleSelectOption
          label="Yes"
          emoji="👍"
          selected={onboardingData.triedBefore === true}
          onSelect={() => handleSelect(true)}
        />
        <SingleSelectOption
          label="No"
          emoji="👎"
          selected={onboardingData.triedBefore === false}
          onSelect={() => handleSelect(false)}
        />
      </View>
    </LesslyPhaseTemplate>
  );
};

const styles = StyleSheet.create({
  optionsContainer: {
    marginTop: theme.spacing.md,
  },
});

export default TriedBefore;
