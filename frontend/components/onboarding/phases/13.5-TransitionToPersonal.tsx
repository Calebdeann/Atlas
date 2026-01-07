import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Transition to personal questions
export const TransitionToPersonal: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="happy"
      speechText="Now let's get a bit more personal."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default TransitionToPersonal;
