import React, { useEffect } from 'react';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// It's time to make a vow to yourself
export const TimeToVow: React.FC = () => {
  const { setButtonText } = useOnboarding();

  useEffect(() => {
    setButtonText('Make My Vow');
  }, [setButtonText]);

  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="happy"
      speechText="It's time to make a vow to yourself…"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
      buttonText="Make My Vow"
    />
  );
};

export default TimeToVow;
