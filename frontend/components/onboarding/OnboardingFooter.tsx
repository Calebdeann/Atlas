import React, { useState, useEffect, useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { theme, brandColors } from '../../constants/theme';

interface OnboardingFooterProps {
  buttonText?: string;
  onContinue: () => void;
  disabled?: boolean;
  appearDelay?: number; // Delay in ms before button appears
  currentPhase?: string; // Current phase to force reset when phase changes
  // Legacy props - kept for backwards compatibility but no longer used
  buttonColors?: readonly string[];
  textColor?: string;
  disabledButtonColors?: readonly string[];
  disabledTextColor?: string;
}

export const OnboardingFooter: React.FC<OnboardingFooterProps> = ({
  buttonText = 'Continue',
  onContinue,
  disabled = false,
  appearDelay = 0,
  currentPhase,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);
  const [ready, setReady] = useState(false);
  const lastPhaseRef = useRef(currentPhase);

  // Reset opacity immediately when phase changes
  useEffect(() => {
    if (currentPhase !== lastPhaseRef.current) {
      opacity.value = 0;
      setReady(false);
      lastPhaseRef.current = currentPhase;
    }
  }, [currentPhase]);

  // Handle delayed appearance
  useEffect(() => {
    // Small debounce to let the phase component set its delay
    const debounceTimer = setTimeout(() => {
      setReady(true);
    }, 50);

    return () => clearTimeout(debounceTimer);
  }, [currentPhase]);

  useEffect(() => {
    if (!ready) return;

    if (appearDelay === 0) {
      opacity.value = withTiming(1, { duration: 400 });
    } else {
      opacity.value = 0;
      const timer = setTimeout(() => {
        opacity.value = withTiming(1, { duration: 400 });
      }, appearDelay);
      return () => clearTimeout(timer);
    }
  }, [appearDelay, ready]);

  const handlePressIn = () => {
    scale.value = withSpring(0.97, {
      damping: 50,
      stiffness: 400,
    });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 30,
      stiffness: 200,
    });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onContinue();
  };

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedContainerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={animatedContainerStyle}>
        <TouchableOpacity
          activeOpacity={0.97}
          onPress={disabled ? undefined : handlePress}
          onPressIn={disabled ? undefined : handlePressIn}
          onPressOut={disabled ? undefined : handlePressOut}
          disabled={disabled}
        >
          <Animated.View
            style={[
              styles.button,
              disabled && styles.buttonDisabled,
              animatedButtonStyle,
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                disabled && styles.buttonTextDisabled,
              ]}
            >
              {buttonText}
            </Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
  },
  button: {
    ...theme.buttons.primary,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#E5E5E5',
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
  },
  buttonText: {
    ...theme.buttons.primaryText,
  },
  buttonTextDisabled: {
    color: brandColors.textSecondary,
  },
});
