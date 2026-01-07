import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Your brain has become dependent on smoking
export const BrainDependent: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="sad"
      speechText="Your brain has become dependent on smoking."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default BrainDependent;
