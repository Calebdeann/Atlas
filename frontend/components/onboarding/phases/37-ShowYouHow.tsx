import React, { useEffect } from 'react';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Do you want me to show you how?
export const ShowYouHow: React.FC = () => {
  const { setButtonText } = useOnboarding();

  useEffect(() => {
    setButtonText('Yes please');
  }, [setButtonText]);

  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="pointing"
      speechText="Do you want me to show you how?"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
      buttonText="Yes please"
    />
  );
};

export default ShowYouHow;
