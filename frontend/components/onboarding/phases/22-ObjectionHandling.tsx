import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Objection handling placeholder
export const ObjectionHandling: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="explaining"
      speechText="I understand your concerns..."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default ObjectionHandling;
