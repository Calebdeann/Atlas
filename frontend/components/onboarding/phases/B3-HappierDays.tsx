import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

export const B3HappierDays: React.FC = () => {
  return (
    <PhaseTemplate
      // Single image
      images={[
        require('../../../assets/images/onboarding/B3.png'),
      ]}
      imageDescription="Graph showing happiness increasing over time after quitting"
      imageSize="medium"
      gradientColors={theme.sectionB.backgroundGradient}
      textColor={theme.sectionB.text}
      textSecondaryColor={theme.sectionB.textSecondary}

      // Content - Title appears after image with slight delay
      title="Life doesn't just get longer. It gets better."
      titleFontSize={28}
      textAlign="center"
      scrollable={false}

      subtitle="We've tracked over 20,000 people who quit using Smokeless. Over 78% report feeling happier and more present within weeks."

      gradientSpread={0.25}
      gradientStrength={1}

      imageVerticalPadding={5}
      imageVerticalOffset={20}

      // Transition timing (in ms)
      // Sequence: Image fades in → Title appears shortly after → Continue button appears
      imageFadeDuration={1000}
      titleAppearDelay={1000}
      continueButtonAppearDelay={2000}
    />
  );
};
