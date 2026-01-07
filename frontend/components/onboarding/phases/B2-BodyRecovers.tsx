import React, { useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';

const recoveryTimeline = [
  { time: '20 minutes after quitting', effect: 'Blood pressure drops to normal levels' },
  { time: '48 hours later', effect: 'Carbon monoxide clears from blood' },
  { time: 'In 2 weeks', effect: 'Lung function improves by up to 30%' },
  { time: 'After 1 year clean', effect: 'Heart risk cut in half (54% lower)' },
];

export const B2BodyRecovers: React.FC = () => {
  // Animation values for each timeline item
  const itemOpacities = recoveryTimeline.map(() => useSharedValue(0));
  const highlightProgress = recoveryTimeline.map(() => useSharedValue(0));

  useEffect(() => {
    // Stagger animation for each timeline item appearance
    itemOpacities.forEach((opacity, index) => {
      opacity.value = withDelay(
        index * 100,
        withTiming(1, {
          duration: 300,
          easing: Easing.out(Easing.ease),
        })
      );
    });

    // Highlight first item by default
    highlightProgress[0].value = withDelay(
      400,
      withTiming(1, {
        duration: 200,
        easing: Easing.out(Easing.ease),
      })
    );
  }, []);

  const handleItemPress = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Unhighlight all items
    highlightProgress.forEach((progress) => {
      progress.value = withTiming(0, {
        duration: 200,
        easing: Easing.out(Easing.ease),
      });
    });

    // Highlight selected item
    highlightProgress[index].value = withTiming(1, {
      duration: 200,
      easing: Easing.out(Easing.ease),
    });
  };

  return (
    <PhaseTemplate
      images={[require('../../../assets/images/onboarding/B2.png')]}
      imageDescription="Body outline lighting up progressively"
      gradientColors={theme.sectionB.backgroundGradient}
      textColor={theme.sectionB.text}
      textSecondaryColor={theme.sectionB.textSecondary}
      title="Here's What Happens After Your Last Cigarette"
      titleFontSize={29}
      titleMarginBottom={10}
      continueButtonAppearDelay={1000}
      subtitle={"Science shows this is the biological recovery process your body follows."}
      textAlign="center"
      imageSize="extrasmall"
      topPadding={10}
    >
      {/* EXPERIMENT 1: Minimal Flowing Timeline - No blocks, just clean typography */}
      <View style={styles.timelineContainer}>
        {recoveryTimeline.map((item, index) => {
          const itemOpacity = itemOpacities[index];
          const itemHighlight = highlightProgress[index];

          const itemStyle = useAnimatedStyle(() => ({
            opacity: itemOpacity.value,
          }));

          const timeTextStyle = useAnimatedStyle(() => {
            const progress = itemHighlight.value;
            const color = interpolateColor(
              progress,
              [0, 1],
              [theme.sectionB.textSecondary, theme.sectionB.accent]
            );
            return {
              color,
              transform: [{ scale: 1 + (progress * 0.05) }]
            };
          });

          const effectTextStyle = useAnimatedStyle(() => {
            const progress = itemHighlight.value;
            const color = interpolateColor(
              progress,
              [0, 1],
              [theme.sectionB.text, theme.sectionB.text]
            );
            return {
              color,
              opacity: 0.85 + (progress * 0.15)
            };
          });

          const dotStyle = useAnimatedStyle(() => {
            const progress = itemHighlight.value;
            return {
              transform: [{ scale: 1 + (progress * 0.4) }],
              opacity: 0.4 + (progress * 0.6),
            };
          });

          const lineStyle = useAnimatedStyle(() => {
            const progress = itemHighlight.value;
            return {
              opacity: 0.2 + (progress * 0.3),
            };
          });

          return (
            <View key={index} style={styles.timelineItem}>
              <View style={styles.timelineMarker}>
                <Animated.View style={itemStyle}>
                  <Animated.View style={[styles.timelineDot, dotStyle]} />
                </Animated.View>
                {index < recoveryTimeline.length - 1 && (
                  <Animated.View style={[styles.timelineLine, lineStyle]} />
                )}
              </View>
              <Animated.View style={[{ flex: 1 }, itemStyle]}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleItemPress(index)}
                  style={{ flex: 1 }}
                >
                  <View style={styles.timelineContent}>
                    <Animated.Text style={[styles.timeText, timeTextStyle]}>
                      {item.time}
                    </Animated.Text>
                    <Animated.Text style={[styles.effectText, effectTextStyle]}>
                      {item.effect}
                    </Animated.Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            </View>
          );
        })}
      </View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  timelineContainer: {
    paddingHorizontal: theme.spacing.lg,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 0,
  },
  timelineMarker: {
    alignItems: 'center',
    marginRight: theme.spacing.md + 2,
    paddingTop: 3,
    width: 10,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.sectionB.accent,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: theme.sectionB.accent,
    marginTop: 6,
    marginBottom: -12,
  },
  timelineContent: {
    flex: 1,
    paddingVertical: theme.spacing.xs - 2,
    marginBottom: theme.spacing.sm + 4,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 3,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  effectText: {
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 22,
  },
});
