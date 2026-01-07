import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { InteractiveCigaretteSlider } from '../InteractiveCigaretteSlider';
import { useOnboarding } from '../../../contexts/OnboardingContext';

// How many cigarettes do you smoke per day?
export const CigarettesPerDay: React.FC = () => {
  const { updateData } = useOnboarding();

  const handleCigarettesChange = (cigarettes: number) => {
    updateData({ cigarettesPerDay: cigarettes });
  };

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="thinking"
      speechText="How many cigarettes do you smoke per day?"
      animateTyping={false}
      lesslySize="small"
    >
      <InteractiveCigaretteSlider onCigarettesChange={handleCigarettesChange} />
    </LesslyPhaseTemplate>
  );
};

export default CigarettesPerDay;
