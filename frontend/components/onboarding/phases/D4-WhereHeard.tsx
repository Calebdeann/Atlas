import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { SingleSelectOption } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const sources = [
  { value: 'instagram', label: 'Instagram', emoji: '📸' },
  { value: 'tiktok', label: 'TikTok', emoji: '🎵' },
  { value: 'app-store', label: 'App Store', emoji: '📱' },
  { value: 'advertisement', label: 'Advertisement', emoji: '📢' },
  { value: 'friends-family', label: 'Friends & Family', emoji: '👥' },
  { value: 'other', label: 'Other', emoji: '❓' },
];

export const D4WhereHeard: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [selected, setSelected] = useState<string>(onboardingData.whereHeard || '');

  useEffect(() => {
    updateData({ whereHeard: selected });
  }, [selected]);

  const selectOption = (value: string) => {
    setSelected(value);
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      topPadding={30}
      title="Where did you hear about Smokeless?"
      subtitle="Just curious."
      textAlign="left"
    >
      <View style={styles.optionsContainer}>
        {sources.map((source, index) => (
          <Animated.View
            key={source.value}
            entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
          >
            <SingleSelectOption
              label={source.label}
              emoji={source.emoji}
              selected={selected === source.value}
              onSelect={() => selectOption(source.value)}
            />
          </Animated.View>
        ))}
      </View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  optionsContainer: {
    marginTop: 0,
  },
});
