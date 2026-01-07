import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

export const A1EmotionalHook: React.FC = () => {
  return (
    <PhaseTemplate
      // Single image
      images={[
        require('../../../assets/images/onboarding/A1-.png'),
      ]}
      imageDescription="Hourglass representing time lost to smoking"
      imageSize="large"
      gradientColors={theme.sectionA.backgroundGradient}

      // Content
      title="Every cigarette takes 11 minutes from your life."
      titleFontSize={28}
      textAlign="center"
      titleAppearDelay={1400}
      scrollable={false}

      subtitle="That's 8 days every year for the average smoker."
      subtitleAppearDelay={2000}

      gradientSpread={0.25}
      gradientStrength={1}

      topPadding={20}
      imageVerticalPadding={5}
      imageVerticalOffset={20}

      // Transition timing
      imageFadeDuration={1400}
      continueButtonAppearDelay={2600}
    />
  );
};
