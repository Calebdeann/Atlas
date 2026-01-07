import React from 'react';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { useEffect } from 'react';

// Now, let's get your personalised plan
export const GetYourPlan: React.FC = () => {
  const { setButtonText } = useOnboarding();

  useEffect(() => {
    setButtonText('Get My Plan');
  }, [setButtonText]);

  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="happy"
      speechText="Now, let's get your personalised plan."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
      buttonText="Get My Plan"
    />
  );
};

export default GetYourPlan;
