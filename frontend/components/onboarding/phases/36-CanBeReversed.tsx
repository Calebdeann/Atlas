import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// But luckily this can be reversed
export const CanBeReversed: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="explaining"
      speechText="But luckily this can be reversed."
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default CanBeReversed;
