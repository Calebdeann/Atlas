import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';

// Personalized Greeting
export const PersonalizedGreeting: React.FC = () => {
  const { onboardingData } = useOnboarding();
  const name = onboardingData.name || 'friend';

  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="happy"
      speechText={`Nice to meet you, ${name}!`}
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default PersonalizedGreeting;
