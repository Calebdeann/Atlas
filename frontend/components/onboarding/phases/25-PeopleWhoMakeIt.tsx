import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';

// People who make it this far on average have an 88% quit rate
export const PeopleWhoMakeIt: React.FC = () => {
  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="happy"
      speechText="People who make it this far on average have an 88% quit rate"
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default PeopleWhoMakeIt;
