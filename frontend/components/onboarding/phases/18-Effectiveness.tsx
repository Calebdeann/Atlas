import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { LesslyPhaseTemplate } from '../LesslyPhaseTemplate';
import { brandColors, theme } from '../../../constants/theme';

// Smokeless Effectiveness - show 3x likelihood graphic
export const Effectiveness: React.FC = () => {
  // Animated values for bar heights
  const withoutBarHeight = useSharedValue(0);
  const withBarHeight = useSharedValue(0);
  const multiplierOpacity = useSharedValue(0);
  const multiplierScale = useSharedValue(0.5);

  useEffect(() => {
    // Animate the "without" bar first
    withoutBarHeight.value = withDelay(
      600,
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })
    );
    // Then animate the "with" bar
    withBarHeight.value = withDelay(
      1000,
      withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })
    );
    // Pop in the 3x multiplier
    multiplierOpacity.value = withDelay(1800, withTiming(1, { duration: 300 }));
    multiplierScale.value = withDelay(1800, withSpring(1, { damping: 12, stiffness: 200 }));
  }, []);

  const withoutBarStyle = useAnimatedStyle(() => ({
    height: `${withoutBarHeight.value * 25}%`,
  }));

  const withBarStyle = useAnimatedStyle(() => ({
    height: `${withBarHeight.value * 75}%`,
  }));

  const multiplierStyle = useAnimatedStyle(() => ({
    opacity: multiplierOpacity.value,
    transform: [{ scale: multiplierScale.value }],
  }));

  return (
    <LesslyPhaseTemplate
      variant="question"
      pose="pointing"
      speechText="You're 3x more likely to quit smoking with Smokeless"
      animateTyping={true}
      disableButtonUntilTypingComplete={true}
    >
      <View style={styles.container}>
        {/* Card container */}
        <Animated.View
          entering={FadeInDown.delay(400).duration(500)}
          style={styles.card}
        >
          {/* Comparison boxes row */}
          <View style={styles.comparisonRow}>
            {/* Without Smokeless box */}
            <View style={styles.comparisonBox}>
              <Text style={styles.comparisonLabel}>Without{'\n'}Smokeless</Text>
              <View style={styles.barWrapper}>
                <Animated.View style={[styles.barWithout, withoutBarStyle]} />
              </View>
            </View>

            {/* With Smokeless box */}
            <View style={[styles.comparisonBox, styles.comparisonBoxHighlight]}>
              <Text style={[styles.comparisonLabel, styles.labelHighlight]}>
                With{'\n'}Smokeless
              </Text>
              <View style={styles.barWrapper}>
                <Animated.View style={[styles.barWith, withBarStyle]}>
                  <Animated.Text style={[styles.multiplierText, multiplierStyle]}>
                    3x
                  </Animated.Text>
                </Animated.View>
              </View>
            </View>
          </View>

          {/* Footnote */}
          <Animated.Text
            entering={FadeIn.delay(2200).duration(400)}
            style={styles.footnote}
          >
            Smokeless makes it easy and{'\n'}holds you accountable.
          </Animated.Text>
        </Animated.View>
      </View>
    </LesslyPhaseTemplate>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    width: '100%',
    alignContent: 'center'
  },
  card: {
    backgroundColor: brandColors.border,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing['2xl'],
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
  },
  comparisonRow: {
    flexDirection: 'row',
    gap: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  comparisonBox: {
    flex: 1,
    backgroundColor: brandColors.background,
    borderRadius: theme.borderRadius.lg,
    paddingTop: theme.spacing.md,
    height: 220,
    alignItems: 'center',
    overflow: 'hidden',
  },
  comparisonBoxHighlight: {
    backgroundColor: brandColors.primary,
  },
  comparisonLabel: {
    fontSize: theme.typography.fontSizeMD,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
  },
  labelHighlight: {
    color: '#FFFFFF',
  },
  barWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  barWithout: {
    width: '100%',
    backgroundColor: '#6B7280',
    borderRadius: theme.borderRadius.lg,
    minHeight: 8,
  },
  barWith: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: theme.borderRadius.lg,
    minHeight: 8,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: theme.spacing.md,
  },
  multiplierText: {
    fontSize: 32,
    fontFamily: theme.typography.fontFamilyBold,
    color: '#FFFFFF',
  },
  footnote: {
    fontSize: theme.typography.fontSizeSM,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default Effectiveness;
