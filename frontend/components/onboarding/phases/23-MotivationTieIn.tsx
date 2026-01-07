import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { GrowthGraph } from '../GrowthGraph';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

// Get primary motivation text
const getMotivationText = (motives: string[] | undefined): string => {
  if (!motives || motives.length === 0) return 'yourself';

  const motivationMap: Record<string, string> = {
    health: 'your health',
    family: 'your family',
    financial: 'your finances',
    selfimprovement: 'self improvement',
    other: 'your goals',
  };

  return motivationMap[motives[0]] || 'yourself';
};

// Personal Motivation Tie-in with growth curve
export const MotivationTieIn: React.FC = () => {
  const { onboardingData } = useOnboarding();
  const motivationText = getMotivationText(onboardingData.quitMotives);

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="thumbs-up"
      speechText={`You have great potential to quit for ${motivationText}!`}
      animateTyping={true}
      disableButtonUntilTypingComplete={true}
    >
      <View style={styles.container}>
        <Animated.View entering={FadeInDown.delay(800).duration(600)}>
          <GrowthGraph
            title="Expected growth"
            subtitle="People who stay consistent for 7 days are 3x more likely to quit for good by day 30."
            animationDelay={1000}
          />
        </Animated.View>
      </View>
    </LesslyPhaseTemplate>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.sm,
  },
});

export default MotivationTieIn;
