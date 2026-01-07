import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Picker } from '@react-native-picker/picker';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { brandColors, theme } from '../../../constants/theme';

// How old are you?
export const YourAge: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [age, setAge] = useState<number>(onboardingData.age || 25);

  useEffect(() => {
    updateData({ age });
  }, [age]);

  // Generate age options from 12 to 100
  const ageOptions = Array.from({ length: 89 }, (_, i) => i + 12);

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="thinking"
      speechText="How old are you?"
      animateTyping={false}
    >
      <Animated.View
        entering={FadeInDown.delay(50).duration(400)}
        style={styles.pickerContainer}
      >
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={age}
            onValueChange={(itemValue) => setAge(itemValue)}
            style={styles.picker}
            itemStyle={styles.pickerItem}
          >
            {ageOptions.map((ageValue) => (
              <Picker.Item
                key={ageValue}
                label={`${ageValue}`}
                value={ageValue}
              />
            ))}
          </Picker>
        </View>
      </Animated.View>
    </LesslyPhaseTemplate>
  );
};

const styles = StyleSheet.create({
  pickerContainer: {
    marginTop: theme.spacing.md,
  },
  pickerWrapper: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  picker: {
    height: 200,
  },
  pickerItem: {
    fontSize: theme.typography.fontSizeXL,
    color: brandColors.text,
    fontWeight: theme.typography.fontWeightMedium,
  },
});

export default YourAge;
