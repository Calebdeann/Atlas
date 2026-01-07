import React, { useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  useOnboarding,
  canGoBack,
  shouldShowProgress,
  getProgressPercentage,
} from '../../contexts/OnboardingContext';
import { theme, endowedProgressCurve } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface OnboardingHeaderProps {
  onBack?: () => void;
  iconColor?: string;
}

export const OnboardingHeader: React.FC<OnboardingHeaderProps> = ({
  onBack,
  iconColor = theme.common.white,
}) => {
  const { currentPhase, previousPhase } = useOnboarding();

  const showProgress = shouldShowProgress(currentPhase);
  const showBackButton = showProgress && canGoBack(currentPhase); // Only show back button if progress bar is shown
  const rawProgress = getProgressPercentage(currentPhase) / 100;

  // Apply endowed progress curve
  const displayProgress = endowedProgressCurve(rawProgress);

  // Animated values - Must be declared before any conditional returns
  const progressWidth = useSharedValue(0);
  const backButtonOpacity = useSharedValue(showBackButton ? 1 : 0);

  // Update progress animation
  useEffect(() => {
    progressWidth.value = withSpring(displayProgress, {
      damping: 30,
      stiffness: 90,
    });
  }, [displayProgress]);

  // Update back button visibility
  useEffect(() => {
    backButtonOpacity.value = withTiming(showBackButton ? 1 : 0, {
      duration: 200,
    });
  }, [showBackButton]);

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  const backButtonStyle = useAnimatedStyle(() => ({
    opacity: backButtonOpacity.value,
  }));

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onBack) {
      onBack();
    } else {
      previousPhase();
    }
  };

  // Don't render header at all if progress bar isn't shown
  // This check must come AFTER all hooks to comply with Rules of Hooks
  if (!showProgress) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {/* Back Button */}
        <Animated.View style={[styles.backButtonContainer, backButtonStyle]}>
          {showBackButton && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color={iconColor} />
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <Animated.View
              style={[
                styles.progressBarFill,
                progressBarStyle,
              ]}
            >
              {/* Highlight bar for shiny effect */}
              <View style={styles.progressHighlight} />
            </Animated.View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.md,
    backgroundColor: 'transparent',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  backButtonContainer: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: theme.spacing.md,
    justifyContent: 'center',
  },
  progressBarBg: {
    height: 20,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    backgroundColor: '#DEDEDE',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    backgroundColor: '#21252B',
    overflow: 'hidden',
  },
  progressHighlight: {
    position: 'absolute',
    top: 5,
    left: 10,
    right: 10,
    height: 2,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
});
