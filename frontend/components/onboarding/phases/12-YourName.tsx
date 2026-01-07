import React, { useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { brandColors, theme } from '../../../constants/theme';

// What should we call you?
export const YourName: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [name, setName] = useState(onboardingData.name || '');

  const handleNameChange = (text: string) => {
    setName(text);
    updateData({ name: text.trim() });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="happy"
      speechText="What should we call you?"
      animateTyping={false}
    >
      <Animated.View entering={FadeIn.delay(100).duration(400)} style={styles.container}>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={handleNameChange}
          placeholder="Enter your name"
          placeholderTextColor={brandColors.textSecondary}
          autoFocus={true}
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={30}
        />
      </Animated.View>
    </LesslyPhaseTemplate>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: theme.spacing.xl,
  },
  input: {
    backgroundColor: brandColors.white,
    borderWidth: 2,
    borderColor: brandColors.border,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md + 4,
    paddingHorizontal: theme.spacing.lg,
    fontSize: theme.typography.fontSizeXL,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    textAlign: 'center',
  },
});

export default YourName;
