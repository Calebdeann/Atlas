import React, { useRef, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, GestureResponderEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

const { width } = Dimensions.get('window');

const MIN_VALUE = 5;
const MAX_VALUE = 40;
const STEP = 1;
const TICK_SPACING = 10;

// How much does one pack cost?
export const PackCost: React.FC = () => {
  const { onboardingData, updateData } = useOnboarding();
  const currentValue = onboardingData.packCost || 30;

  const lastHapticValue = useRef(currentValue);
  const startX = useRef(0);
  const startValue = useRef(currentValue);
  const translateX = useSharedValue(-(currentValue - MIN_VALUE) * TICK_SPACING);

  // Sync translateX when currentValue changes externally
  useEffect(() => {
    translateX.value = -(currentValue - MIN_VALUE) * TICK_SPACING;
  }, [currentValue]);

  const triggerHaptic = useCallback((value: number) => {
    if (value !== lastHapticValue.current) {
      // Stronger haptic every $10
      if (value % 10 === 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else if (value % 5 === 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      lastHapticValue.current = value;
    }
  }, []);

  const snapToNearest = useCallback((x: number): number => {
    const rawValue = MIN_VALUE + (-x / TICK_SPACING);
    const snappedValue = Math.round(rawValue / STEP) * STEP;
    return Math.max(MIN_VALUE, Math.min(MAX_VALUE, snappedValue));
  }, []);

  const handleResponderGrant = useCallback((event: GestureResponderEvent) => {
    startX.current = event.nativeEvent.pageX;
    startValue.current = currentValue;
  }, [currentValue]);

  const handleResponderMove = useCallback((event: GestureResponderEvent) => {
    const deltaX = event.nativeEvent.pageX - startX.current;
    const baseX = -(startValue.current - MIN_VALUE) * TICK_SPACING;
    const newX = baseX + deltaX;
    const clampedX = Math.max(-(MAX_VALUE - MIN_VALUE) * TICK_SPACING, Math.min(0, newX));

    translateX.value = clampedX;

    const newValue = snapToNearest(clampedX);
    if (newValue !== lastHapticValue.current) {
      triggerHaptic(newValue);
      updateData({ packCost: newValue });
    }
  }, [snapToNearest, triggerHaptic, updateData]);

  const handleResponderRelease = useCallback((event: GestureResponderEvent) => {
    const deltaX = event.nativeEvent.pageX - startX.current;
    const baseX = -(startValue.current - MIN_VALUE) * TICK_SPACING;
    const newX = baseX + deltaX;
    const finalValue = snapToNearest(newX);
    const snappedX = -(finalValue - MIN_VALUE) * TICK_SPACING;

    translateX.value = withSpring(snappedX, {
      damping: 20,
      stiffness: 300,
      mass: 0.5,
    });

    updateData({ packCost: finalValue });
  }, [snapToNearest, updateData]);

  const rulerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Generate tick marks
  const ticks = [];
  for (let i = MIN_VALUE; i <= MAX_VALUE; i += STEP) {
    const isMajor = i % 10 === 0;
    const isMid = i % 5 === 0 && !isMajor;

    ticks.push(
      <View key={i} style={styles.tickContainer}>
        <View
          style={[
            styles.tick,
            isMajor && styles.tickMajor,
            isMid && styles.tickMid,
          ]}
        />
      </View>
    );
  }

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="thinking"
      speechText="How much does one pack cost?"
      animateTyping={false}
    >
      <View style={styles.container}>
        {/* Label */}
        <Text style={styles.label}>Around...</Text>

        {/* Current Value Display */}
        <Text style={styles.valueDisplay}>${currentValue}</Text>

        {/* Ruler Container */}
        <View
          style={styles.rulerContainer}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={handleResponderGrant}
          onResponderMove={handleResponderMove}
          onResponderRelease={handleResponderRelease}
          onResponderTerminationRequest={() => false}
        >
          {/* Center Indicator */}
          <View style={styles.centerIndicator} />

          {/* Scrollable Ruler */}
          <Animated.View style={[styles.ruler, rulerStyle]}>
            {ticks}
          </Animated.View>
        </View>

        {/* Range Labels */}
        <View style={styles.rangeLabels}>
          <Text style={styles.rangeLabel}>${MIN_VALUE}</Text>
          <Text style={styles.rangeLabel}>${MAX_VALUE}+</Text>
        </View>
      </View>
    </LesslyPhaseTemplate>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: theme.spacing.xl,
    alignItems: 'center',
  },
  label: {
    fontSize: theme.typography.fontSizeMD,
    fontFamily: theme.typography.fontFamilyMedium,
    color: theme.brand.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  valueDisplay: {
    fontSize: 72,
    fontFamily: theme.typography.fontFamilyBold,
    color: theme.brand.text,
    marginBottom: theme.spacing.xl,
  },
  rulerContainer: {
    width: width,
    height: 80,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  centerIndicator: {
    position: 'absolute',
    width: 3,
    height: 50,
    backgroundColor: theme.brand.text,
    borderRadius: 1.5,
    zIndex: 10,
    left: width / 2 - 1.5,
  },
  ruler: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 80,
    position: 'absolute',
    left: width / 2 - TICK_SPACING / 2,
  },
  tickContainer: {
    width: TICK_SPACING,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    width: 1,
    height: 16,
    backgroundColor: theme.brand.textSecondary,
    opacity: 0.4,
  },
  tickMid: {
    height: 24,
    opacity: 0.6,
  },
  tickMajor: {
    height: 36,
    width: 2,
    backgroundColor: theme.brand.textSecondary,
    opacity: 0.8,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: width * 0.8,
    marginTop: theme.spacing.md,
  },
  rangeLabel: {
    fontSize: theme.typography.fontSizeSM,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.brand.textSecondary,
    opacity: 0.6,
  },
});

export default PackCost;
