import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Goals mean nothing...
export const GoalsMeanNothing: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="supportive"
      speechText="Goals mean nothing without action."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default GoalsMeanNothing;
