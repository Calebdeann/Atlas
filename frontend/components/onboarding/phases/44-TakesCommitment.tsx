import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// This will take a commitment
export const TakesCommitment: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="determined"
      speechText="This will take a commitment."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
      buttonText='I know...'
    />
  );
};

export default TakesCommitment;
