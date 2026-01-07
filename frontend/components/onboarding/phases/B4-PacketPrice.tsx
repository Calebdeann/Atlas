import React, { useState, useEffect } from 'react';
import { PhaseTemplate } from '../PhaseTemplate';
import { GridSelectOption, GridSelectContainer } from '../FormComponents';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const priceOptions = [
  { value: 8, label: '$8', emoji: '💵' },
  { value: 12, label: '$12', emoji: '💴' },
  { value: 16, label: '$16', emoji: '💰' },
  { value: 22, label: '$22', emoji: '💸' },
  { value: 30, label: '$30', emoji: '🔥' },
  { value: 40, label: '$40+', emoji: '💀' },
];

export const B4PacketPrice: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const [selectedPrice, setSelectedPrice] = useState<number | null>(onboardingData.packetPrice || null);

  useEffect(() => {
    if (selectedPrice !== null) {
      updateData({ packetPrice: selectedPrice });
    }
  }, [selectedPrice]);

  const handlePriceSelect = (price: number) => {
    setSelectedPrice(price);
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      topPadding={30}
      title="How much does a pack cost?"
      subtitle="Select the closest price."
      textAlign="left"
    >
      <GridSelectContainer>
        {priceOptions.map((option) => (
          <GridSelectOption
            key={option.value}
            label={option.label}
            emoji={option.emoji}
            selected={selectedPrice === option.value}
            onSelect={() => handlePriceSelect(option.value)}
          />
        ))}
      </GridSelectContainer>
    </PhaseTemplate>
  );
};
