import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LineChart } from 'react-native-chart-kit';
import { theme } from '../../constants/theme';
import { opacity } from 'react-native-reanimated/lib/typescript/Colors';

const { width } = Dimensions.get('window');

interface LifeExpectancyForkProps {
  onAnimationComplete?: () => void;
}

export const LifeExpectancyFork: React.FC<LifeExpectancyForkProps> = ({
  onAnimationComplete,
}) => {
  // Animation progress values
  const baselineProgress = useSharedValue(0);
  const smokingPathProgress = useSharedValue(0);
  const quittingPathProgress = useSharedValue(0);
  const decisionPointGlow = useSharedValue(0);

  useEffect(() => {
    // Simple animation for labels
    decisionPointGlow.value = withDelay(
      500,
      withSequence(
        withTiming(1, { duration: 300, easing: Easing.out(Easing.ease) }),
        withTiming(0.7, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) })
      )
    );

    smokingPathProgress.value = withDelay(
      800,
      withTiming(1, {
        duration: 800,
        easing: Easing.out(Easing.ease),
      })
    );

    quittingPathProgress.value = withDelay(
      800,
      withTiming(1, {
        duration: 800,
        easing: Easing.out(Easing.ease),
      })
    );

    // Trigger complete callback
    setTimeout(() => {
      onAnimationComplete?.();
    }, 2000);
  }, []);

  const decisionPointStyle = useAnimatedStyle(() => ({
    opacity: decisionPointGlow.value,
  }));

  const smokingLabelStyle = useAnimatedStyle(() => ({
    opacity: smokingPathProgress.value,
  }));

  const quittingLabelStyle = useAnimatedStyle(() => ({
    opacity: quittingPathProgress.value,
  }));

  // Chart data - two datasets for the fork
  const chartWidth = width * 0.9;

  const data = {
    labels: ['', '', '', '', ''], // No x-axis labels
    datasets: [
      {
        data: [76, 75.5, 75, 72, 68], // Smoking path: gentle decline together, then steeper decline
        color: (opacity = 1) => `rgba(168, 168, 176, ${opacity})`, // Muted gray
        strokeWidth: 3,
      },
      {
        data: [76, 75.5, 75, 77, 79], // Smokeless path: same gentle decline until 50%, then upward turn
        color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`, // Green
        strokeWidth: 6,
        withShadow: true,
      },
    ],
  };

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Life Expectancy</Text>
        <LineChart
          data={data}
          width={chartWidth}
          height={200}
          chartConfig={{
            backgroundGradientFrom: theme.sectionA.background,
            backgroundGradientTo: theme.sectionA.background,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity * 0.3})`,
            labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity * 0.4})`,
            style: {
              borderRadius: 16,
            },
            propsForBackgroundLines: {
              strokeDasharray: '',
              stroke: 'rgba(255,255,255,0.08)',
              strokeWidth: 1,
            },
            propsForLabels: {
              fontSize: 11,
            },
            fillShadowGradientOpacity: 0,
            propsForDots: {
              r: '5',
              strokeWidth: '0',
            },
          }}
          bezier
          withDots={true}
          withInnerLines={true}
          withOuterLines={false}
          withVerticalLabels={false}
          withHorizontalLabels={true}
          withHorizontalLines={true}
          segments={4}
          style={styles.chart}
          withShadow={false}
        />

        {/* Decision point indicator */}
        <Animated.View style={[styles.todayIndicator, decisionPointStyle]}>
          <View style={styles.todayDot} />
          <Text style={styles.todayLabel}>Today</Text>
        </Animated.View>

        {/* Path labels */}
        <Animated.View style={[styles.smokingLabel, smokingLabelStyle]}>
          <Text style={styles.smokingText}>Keep Smoking</Text>
        </Animated.View>

        <Animated.View style={[styles.quittingLabel, quittingLabelStyle]}>
          <Text style={styles.quittingText}>Smokeless</Text>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  chartContainer: {
    position: 'relative',
    width: width * 0.9,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    backgroundColor: theme.sectionA.background,
  },
  chart: {
    marginVertical: 0,
    borderRadius: theme.borderRadius.lg,
  },
  todayIndicator: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -13,
    marginTop: -7,
    alignItems: 'center',
    zIndex: 10,
    flexDirection: 'column',
    gap: 6,
  },
  todayDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#f9d716',
    borderWidth: 2,
    borderColor: 'rgba(249, 185, 22, 0.4)',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  todayLabel: {
    fontSize: theme.typography.fontSizeXS,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#f9d716',
    fontWeight: theme.typography.fontWeightSemibold,
  },
  chartTitle: {
    fontSize: theme.typography.fontSizeMD,
    color: theme.common.white,
    fontWeight: theme.typography.fontWeightSemibold,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  smokingLabel: {
    position: 'absolute',
    right: 10,
    bottom: 8,
    alignItems: 'flex-end',
  },
  smokingText: {
    fontSize: theme.typography.fontSizeSM,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#A8A8B0',
    fontWeight: theme.typography.fontWeightSemibold,
  },
  quittingLabel: {
    position: 'absolute',
    right: 15,
    top: 45,
    alignItems: 'flex-end',
  },
  quittingText: {
    fontSize: theme.typography.fontSizeSM,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#10B981',
    fontWeight: theme.typography.fontWeightSemibold,
    textShadowColor: 'rgba(16, 185, 129, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
});
