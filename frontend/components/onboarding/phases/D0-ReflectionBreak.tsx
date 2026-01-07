import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

export const D0ReflectionBreak: React.FC = () => {
  return (
    <PhaseTemplate
      // Single image
      images={[require('../../../assets/images/onboarding/D0.png')]}
      imageDescription="Reflective transition - journal, mirror, or pathway"
      imageSize="medium"
      gradientColors={theme.sectionC.backgroundGradient}

      // Content - Title appears after image with slight delay
      title="Every cigarette was a conversation you had with pain"
      titleFontSize={28}
      textAlign="center"

      subtitle="Not anymore. Now let's talk about freedom."

      gradientSpread={0.25}
      gradientStrength={1}
      scrollable={false}
      topPadding={60}
      imageVerticalPadding={5}
      imageVerticalOffset={20}

      // Transition timing (in ms)
      // Sequence: Image fades in → Title appears shortly after → Continue button appears
      imageFadeDuration={1000}              // Image fade-in speed
      titleAppearDelay={1000}               // Title appears 1s after component mounts
      continueButtonAppearDelay={2200}      // Continue button appears after sequence completes
    />
  );
};
