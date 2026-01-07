import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '@/constants/theme';

export const C4StatInsight: React.FC = () => {
  return (
    <PhaseTemplate
      // Image - you'll need to add C4.png to assets/images/onboarding/
      images={[
        require('../../../assets/images/onboarding/C4.png'),
      ]}
      imageDescription="Person understanding their psychological triggers"
      imageSize="large"
      gradientColors={theme.sectionC.backgroundGradient}

      // Content
      title="You are 2.5x more likely to quit if you know the cause."
      titleFontSize={26}
      textAlign="center"
      scrollable={false}

      subtitle="Let's explore what's really driving your smoking habit."

      gradientSpread={0.25}
      gradientStrength={1}

      imageVerticalPadding={5}
      imageVerticalOffset={20}

      // Transition timing
      imageFadeDuration={1000}
      titleAppearDelay={1000}
      continueButtonAppearDelay={2000}
    />
  );
};
