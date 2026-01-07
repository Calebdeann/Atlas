import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// Mascot Introduction - Lessly introduces herself
export const MascotIntro: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="waving"
      speechText="Greetings! I'm Lessly!"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default MascotIntro;
