import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { TextInput } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

export const B5YourName: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [name, setName] = useState<string>(onboardingData.name || '');
  const nameRef = useRef(name);

  // Keep ref in sync with state for cleanup
  useEffect(() => {
    nameRef.current = name;
  }, [name]);

  // Save on every keystroke
  useEffect(() => {
    updateData({ name: name.trim() });
  }, [name]);

  // Also save on unmount to catch any edge cases
  useEffect(() => {
    return () => {
      if (nameRef.current.trim()) {
        updateData({ name: nameRef.current.trim() });
      }
    };
  }, []);

  // Handle when input loses focus - saves the final value immediately
  const handleEndEditing = (finalText: string) => {
    const trimmed = finalText.trim();
    setName(finalText);
    updateData({ name: trimmed });
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      topPadding={30}
      title="What should we call you?"
      subtitle="Your name helps us personalize your journey."
      textAlign="left"
    >
      <Animated.View
        entering={FadeInDown.delay(50).duration(400)}
        style={styles.inputContainer}
      >
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={handleEndEditing}
          placeholder="Enter your name"
          autoFocus={true}
          maxLength={50}
        />
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    marginTop: 0,
  },
});
