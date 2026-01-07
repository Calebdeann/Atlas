import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

export const A3YourDoing: React.FC = () => {
  return (
    <PhaseTemplate
      // Single image
      images={[
        require('../../../assets/images/onboarding/A3.png'),
      ]}
      imageDescription="Cracked mirror reflection of user's face obscured by smoke"
      imageSize="large"
      gradientColors={theme.sectionA.backgroundGradient}

      // Content - Title appears after image with slight delay
      title="This didn't just happen to you. YOU caused it."
      titleFontSize={28}
      textAlign="center"
      scrollable={false}

      subtitle='Every cigarette was a choice. Your choice.'

      gradientSpread={0.25}
      gradientStrength={1}

      topPadding={60}
      imageVerticalPadding={5}
      imageVerticalOffset={20}

      // Transition timing (in ms)
      // Sequence: Image fades in → Title appears shortly after → Continue button appears
      imageFadeDuration={1000}              // Image fade-in speed
      titleAppearDelay={1000}               // Title appears 1.5s after component mounts (500ms after image)
      continueButtonAppearDelay={2000}      // Continue button appears after sequence completes
    />
  );
};
