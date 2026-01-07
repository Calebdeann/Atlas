import React from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

interface PlaceholderPhaseProps {
  section: string;
  title: string;
  subtitle?: string;
}

export const PlaceholderPhase: React.FC<PlaceholderPhaseProps> = ({
  section,
  title,
  subtitle,
}) => {
  const getSectionGradient = () => {
    switch (section) {
      case 'C':
        return theme.sectionC.backgroundGradient;
      case 'D':
        return theme.sectionD.backgroundGradient;
      case 'E':
        return theme.sectionE.backgroundGradient;
      default:
        return theme.sectionC.backgroundGradient;
    }
  };

  return (
    <PhaseTemplate
      imageDescription={`Placeholder for ${title}`}
      gradientColors={getSectionGradient()}
      title={title}
      subtitle={subtitle}
      textAlign="center"
    />
  );
};
