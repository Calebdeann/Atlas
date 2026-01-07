import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// "But..." - pivot to hope
export const But: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="arms-crossed"
      speechText="But..."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default But;
