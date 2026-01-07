import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

export const B1CanHeal: React.FC = () => {
  return (
    <PhaseTemplate
      images={[ require('../../../assets/images/onboarding/B1.png')]}
      imageDescription="First sunlight through smoke clearing"
      gradientColors={[theme.sectionB.backgroundGradient[1]]} // Use the lighter background color for image fade
      textColor={theme.sectionB.text}
      textSecondaryColor={theme.sectionB.textSecondary}
      imageVerticalPadding={50}
      title="Healing starts the moment you stop"
      subtitle="Within days, your heart and lungs begin repairing themselves."
      textAlign="center"

      titleAppearDelay={1000}
      subtitleAppearDelay={1600}
      continueButtonAppearDelay={2000}
    />
  );
};
