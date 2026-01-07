import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// In fact...
export const InFact: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="surprised"
      speechText="In fact…"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default InFact;
