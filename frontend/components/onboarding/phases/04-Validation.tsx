import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Validation - Acknowledge user's courage
export const Validation: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="proud"
      speechText="I'm so proud of you for making this first step."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default Validation;
