import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Now, for this to work...
export const ForThisToWork: React.FC = () => {

  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="determined"
      speechText="Now, for this to work…"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default ForThisToWork;
