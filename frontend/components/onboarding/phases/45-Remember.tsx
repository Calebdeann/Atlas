import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Remember...
export const Remember: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="pointing"
      speechText="Remember…"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default Remember;
