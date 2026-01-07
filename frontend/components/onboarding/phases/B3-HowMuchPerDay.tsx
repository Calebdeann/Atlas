import React, { useEffect } from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { InteractiveCigaretteSlider } from '../InteractiveCigaretteSlider';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

export const B3HowMuchPerDay: React.FC = () => {
  const { updateData, setButtonAppearDelay } = useOnboarding();

  const handleCigarettesChange = (cigarettes: number) => {
    updateData({ cigarettesPerDay: cigarettes });
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      title="How many cigarettes do you smoke per day?"
      subtitle="Move the slider to see how it adds up."
      textAlign="center"
      continueButtonAppearDelay={1500}
      delayFooterButton={true}
      topPadding={20}
      scrollable={false}
      titleMarginBottom={theme.spacing.sm}
    >
      <InteractiveCigaretteSlider
        onCigarettesChange={handleCigarettesChange}
      />
    </PhaseTemplate>
  );
};
