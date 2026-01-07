import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Quitting is hard - acknowledge difficulty
export const QuittingHard: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="smoking"
      speechText="Quitting is hard."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default QuittingHard;
