import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';
import { Picker } from '@react-native-picker/picker';

export const C3YourAge: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [age, setAge] = useState<number>(onboardingData.age || 25);

  useEffect(() => {
    updateData({ age });
  }, [age]);

  // Generate age options from 12 to 100
  const ageOptions = Array.from({ length: 89 }, (_, i) => i + 12);

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      topPadding={30}
      title="How old are you?"
      subtitle="This will help us get to know you better."
      textAlign="left"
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
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  pickerContainer: {
    marginTop: theme.spacing.md,
  },
  pickerWrapper: {
    backgroundColor: theme.common.white,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  picker: {
    height: 200,
  },
  pickerItem: {
    fontSize: theme.typography.fontSizeXL,
    color: theme.sectionC.text,
    fontWeight: theme.typography.fontWeightMedium,
  },
});
