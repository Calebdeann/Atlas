import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Well done! - celebrate progress
export const WellDone: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="cheering"
      speechText="Well done!"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default WellDone;
