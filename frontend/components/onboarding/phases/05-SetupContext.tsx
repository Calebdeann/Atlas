import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Setup Context - Set expectations
export const SetupContext: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="explaining"
      speechText="Just 6 quick questions before we start!"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default SetupContext;
