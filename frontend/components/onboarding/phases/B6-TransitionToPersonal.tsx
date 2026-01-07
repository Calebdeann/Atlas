import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

export const B6TransitionToPersonal: React.FC = () => {
  const { onboardingData } = useOnboarding();

  return (
    <PhaseTemplate
      // Single image
      images={[
        require('../../../assets/images/onboarding/B6.png'),
      ]}
      imageDescription="Transition to personal questions"
      imageSize="semilarge"
      gradientColors={theme.sectionC.backgroundGradient}

      // Content
      title={`Nice to meet you${onboardingData.name ? `, ${onboardingData.name}` : ''}.`}
      titleFontSize={28}
      textAlign="center"
      scrollable={false}

      subtitle="Now let's get a bit more personal."

      gradientSpread={0.25}
      gradientStrength={1}

      topPadding={20}
      imageVerticalPadding={5}
      imageVerticalOffset={20}

      // Transition timing
      imageFadeDuration={1000}
      titleAppearDelay={1000}
      continueButtonAppearDelay={1500}
    />
  );
};
