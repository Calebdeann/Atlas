import React from 'react';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';

// Cost Projection - "At this rate..."
export const CostProjection: React.FC = () => {
  const { onboardingData } = useOnboarding();

  // Calculate lifetime cost (assuming 60 more years of life)
  const cigarettesPerDay = onboardingData.cigarettesPerDay || 20;
  const packCost = onboardingData.packCost || 25;
  const packsPerDay = cigarettesPerDay / 20; // Assuming 20 cigarettes per pack
  const lifetimeCost = Math.round(packsPerDay * packCost * 365 * 60);

  return (
    <LesslyPhaseTemplate
      variant="speech"
      pose="burn"
      speechText={`At this rate, you'll literally burn $${lifetimeCost.toLocaleString()} over your lifetime...`}
      animateTyping={true}
      lesslySize="large"
      disableButtonUntilTypingComplete={true}
    />
  );
};

export default CostProjection;
