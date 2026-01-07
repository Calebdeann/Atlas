import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Wow...
export const Wow: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="surprised"
      speechText="Wow…"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default Wow;
