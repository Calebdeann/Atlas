import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface InteractiveCigaretteSliderProps {
  onInactivityComplete?: () => void;
  onCigarettesChange?: (cigarettes: number) => void;
}

export const InteractiveCigaretteSlider: React.FC<InteractiveCigaretteSliderProps> = ({
  onInactivityComplete,
  onCigarettesChange,
}) => {
  const [cigarettesPerDay, setCigarettesPerDay] = useState(5);
  const [isInactive, setIsInactive] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHapticValueRef = useRef(5);
  const isDraggingRef = useRef(false);
  const animatedValue = useSharedValue(5);

  // Calculate years lost based on life expectancy reduction
  const calculateYearsLost = (cigarettes: number): number => {
    // More aggressive calculation to show true impact
    // Research shows pack-a-day smokers lose 10+ years
    // But even light smoking (5/day) reduces life by ~5 years
    // 5 cigs = 6 years, 15 cigs = 10 years, 20 cigs = 12 years, 40 cigs = 22 years
    const baseYearsAt5 = 6;
    const baseYearsAt40 = 22;
    const slope = (baseYearsAt40 - baseYearsAt5) / (40 - 5);
    const yearsLost = baseYearsAt5 + (cigarettes - 5) * slope;
    return Math.max(yearsLost, 0);
  };

  const yearsLost = calculateYearsLost(cigarettesPerDay);

  // Get color based on cigarette count
  const getColorForCount = (count: number): string => {
    if (count < 10) return '#4A90E2'; // Cool blue
    if (count < 20) return '#F5A623'; // Warning orange
    if (count < 30) return '#E27D4A'; // Deep orange
    return '#E24A4A'; // Critical red
  };

  // Animated values for bars (15 bars total)
  const barHeights = Array.from({ length: 15 }, () => useSharedValue(0));
  const pulseScales = Array.from({ length: 15 }, () => useSharedValue(1));

  // Update bar heights based on cigarette count
  useEffect(() => {
    const maxHeight = 140;
    const intensity = Math.min(cigarettesPerDay / 40, 1); // 0 to 1 based on max of 40

    barHeights.forEach((barHeight, index) => {
      // Create exponential growth curve with a gentler start
      const progress = (index + 1) / barHeights.length;
      // Mix linear and exponential for smoother growth: starts visible, ends dramatic
      const linearComponent = progress * 0.3; // 30% linear
      const exponentialComponent = Math.pow(progress, 2.5) * 0.7; // 70% exponential
      const heightMultiplier = linearComponent + exponentialComponent;

      barHeight.value = withSpring(maxHeight * heightMultiplier * intensity, {
        damping: 6.5,
        stiffness: 50,
        mass: 0.5,
      });
    });
  }, [cigarettesPerDay]);

  // Pulse animation when inactive
  const triggerPulse = () => {
    const pulseAnimation = withSequence(
      withTiming(1.05, { duration: 400, easing: Easing.inOut(Easing.ease) }),
      withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) })
    );

    pulseScales.forEach((scale, index) => {
      scale.value = withDelay(index * 30, pulseAnimation);
    });
  };

  // Handle slider change with throttling
  const handleSliderChange = (value: number) => {
    const roundedValue = Math.round(value);

    // Only update if value actually changed
    if (roundedValue === cigarettesPerDay) return;

    setCigarettesPerDay(roundedValue);
    onCigarettesChange?.(roundedValue);

    // Haptic feedback at key thresholds only
    const currentThreshold = Math.floor(roundedValue / 10);
    const lastThreshold = Math.floor(lastHapticValueRef.current / 10);

    if (currentThreshold !== lastThreshold) {
      // Medium pulse when crossing thresholds (10, 20, 30, 40)
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    lastHapticValueRef.current = roundedValue;

    // Reset inactivity timer
    setIsInactive(false);
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }

    inactivityTimerRef.current = setTimeout(() => {
      setIsInactive(true);
      triggerPulse();

      // Trigger complete callback after pulse animation
      setTimeout(() => {
        onInactivityComplete?.();
      }, 1000);
    }, 2000);
  };

  // Initial sweep animation on mount
  useEffect(() => {
    // Animate from 5 to 33 (80% of range from 5-40)
    const targetValue = 5 + (40 - 5) * 0.8; // 33
    const duration = 1500;

    animatedValue.value = withTiming(targetValue, {
      duration,
      easing: Easing.inOut(Easing.ease),
    });

    // Update cigarette count during animation
    const animationInterval = setInterval(() => {
      const currentValue = Math.round(animatedValue.value);
      setCigarettesPerDay(currentValue);
    }, 50);

    // Enable interaction after animation completes
    const enableTimer = setTimeout(() => {
      clearInterval(animationInterval);
      const finalValue = Math.round(targetValue);
      setCigarettesPerDay(finalValue);
      onCigarettesChange?.(finalValue);
      setIsInteractive(true);
    }, duration);

    return () => {
      clearInterval(animationInterval);
      clearTimeout(enableTimer);
    };
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, []);

  const currentColor = getColorForCount(cigarettesPerDay);

  return (
    <View style={styles.container}>
      {/* Combined Tile: Years Lost Counter + Animated Bars */}
      <View style={styles.combinedTile}>
        {/* Years Lost Counter */}
        <View style={styles.counterContainer}>
          <Text style={styles.counterSymbol}>≈</Text>
          <Text style={styles.counterValue}>
            {yearsLost.toFixed(1)}
          </Text>
          <Text style={styles.counterLabel}>years of life lost</Text>
        </View>

        {/* Animated Bars Visualization */}
        <View style={styles.barsContainer}>
          {barHeights.map((barHeight, index) => {
            const isLastBar = index === barHeights.length - 1;
            const barStyle = useAnimatedStyle(() => ({
              height: barHeight.value,
              transform: [{ scaleY: pulseScales[index].value }],
            }));

            return (
              <Animated.View
                key={index}
                style={[
                  styles.bar,
                  barStyle,
                  {
                    backgroundColor: isLastBar ? currentColor : 'rgba(0, 0, 0, 0.1)',
                    shadowColor: isLastBar ? currentColor : 'transparent',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: isLastBar ? 0.8 : 0,
                    shadowRadius: isLastBar ? 8 : 0,
                    elevation: isLastBar ? 8 : 0,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      {/* Slider Label */}
      <Text style={styles.sliderLabel}>
        Cigarettes smoked per day: <Text style={styles.sliderValue}>{cigarettesPerDay}</Text>
      </Text>

      {/* Custom Slider */}
      <View
        style={styles.sliderContainer}
        onStartShouldSetResponder={() => {
          if (!isInteractive) return false;
          isDraggingRef.current = true;
          return true;
        }}
        onMoveShouldSetResponder={() => isInteractive}
        onResponderGrant={() => {
          isDraggingRef.current = true;
        }}
        onResponderMove={(event) => {
          if (!isInteractive) return;
          const { locationX } = event.nativeEvent;
          const sliderWidth = width * 0.85;
          const percentage = Math.max(0, Math.min(1, locationX / sliderWidth));
          const value = 5 + percentage * (40 - 5);
          handleSliderChange(value);
        }}
        onResponderRelease={(event) => {
          if (!isInteractive) return;
          isDraggingRef.current = false;
          const { locationX } = event.nativeEvent;
          const sliderWidth = width * 0.85;
          const percentage = Math.max(0, Math.min(1, locationX / sliderWidth));
          const value = 5 + percentage * (40 - 5);
          handleSliderChange(value);
        }}
        onResponderTerminate={() => {
          isDraggingRef.current = false;
        }}
        onResponderTerminationRequest={() => false}
      >
        <View style={styles.sliderTrack}>
          <View
            style={[
              styles.sliderFill,
              {
                width: `${((cigarettesPerDay - 5) / (40 - 5)) * 100}%`,
                backgroundColor: 'rgba(0, 0, 0, 0.2)',
              },
            ]}
          />
        </View>
        <View
          style={[
            styles.sliderThumb,
            {
              left: `${((cigarettesPerDay - 5) / (40 - 5)) * 100}%`,
            },
          ]}
          pointerEvents="none"
        />
      </View>

      {/* Slider Range Labels */}
      <View style={styles.rangeLabels}>
        <Text style={styles.rangeLabel}>5</Text>
        <Text style={styles.rangeLabel}>40</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  combinedTile: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    width: '90%',
    alignItems: 'center',
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterSymbol: {
    fontSize: 24,
    fontWeight: theme.typography.fontWeightRegular,
    color: '#1A2332',
    opacity: 0.5,
    marginRight: theme.spacing.xs,
  },
  counterValue: {
    fontSize: 48,
    fontWeight: theme.typography.fontWeightBold,
    color: '#1A2332',
    marginRight: theme.spacing.sm,
  },
  counterLabel: {
    fontSize: theme.typography.fontSizeSM,
    fontWeight: theme.typography.fontWeightRegular,
    color: '#1A2332',
    opacity: 0.6,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    height: 140,
    width: '100%',
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.sm,
  },
  bar: {
    flex: 1,
    marginHorizontal: 2,
    borderRadius: 6,
    minHeight: 8,
  },
  sliderLabel: {
    fontSize: theme.typography.fontSizeMD,
    fontWeight: theme.typography.fontWeightRegular,
    color: '#1A2332',
    opacity: 0.7,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  sliderValue: {
    fontSize: theme.typography.fontSizeLG,
    fontWeight: theme.typography.fontWeightBold,
    color: '#1A2332',
  },
  sliderContainer: {
    width: width * 0.85,
    height: 40,
    marginTop: theme.spacing.sm,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1A2332',
    marginLeft: -10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: width * 0.85,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xs,
  },
  rangeLabel: {
    fontSize: theme.typography.fontSizeSM,
    fontWeight: theme.typography.fontWeightRegular,
    color: '#1A2332',
    opacity: 0.5,
  },
});
