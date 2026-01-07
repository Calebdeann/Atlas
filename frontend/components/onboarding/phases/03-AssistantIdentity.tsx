import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Assistant Identity - Lessly explains her role
export const AssistantIdentity: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="happy"
      speechText="I'm your personal quitting assistant!"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default AssistantIdentity;
