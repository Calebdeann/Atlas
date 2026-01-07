import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';
import { useOnboarding } from '../../../contexts/OnboardingContext';

interface Point {
  x: number;
  y: number;
}

export const F4SignCommitment: React.FC = () => {
  const { updateData } = useOnboarding();
  const [paths, setPaths] = useState<string[]>([]);
  const currentPath = useRef<Point[]>([]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        currentPath.current = [{ x: locationX, y: locationY }];
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        currentPath.current.push({ x: locationX, y: locationY });

        // Convert points to SVG path
        const pathData = currentPath.current
          .map((point, index) => {
            if (index === 0) {
              return `M ${point.x} ${point.y}`;
            }
            return `L ${point.x} ${point.y}`;
          })
          .join(' ');

        setPaths((prevPaths) => {
          const newPaths = [...prevPaths];
          if (newPaths.length > 0 && currentPath.current.length > 1) {
            newPaths[newPaths.length - 1] = pathData;
          } else {
            newPaths.push(pathData);
          }
          return newPaths;
        });
      },
      onPanResponderRelease: () => {
        if (currentPath.current.length > 0) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          updateData({ hasSignedCommitment: true });
        }
        currentPath.current = [];
      },
    })
  ).current;

  const handleClear = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPaths([]);
    currentPath.current = [];
    updateData({ hasSignedCommitment: false });
  };

  return (
    <PhaseTemplate
      gradientColors={theme.sectionF.backgroundGradient}
      title="Sign your commitment"
      subtitle="Finally, promise yourself that you will never smoke again."
      buttonText="Confirm Signature"
      topPadding={20}
      contentPaddingHorizontal={theme.spacing.xl}
      scrollable={false}
      titleFontWeight="Bold"
    >
      <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.canvasContainer}>
        <View style={styles.canvasWrapper} {...panResponder.panHandlers}>
          <TouchableOpacity onPress={handleClear} style={styles.trashButton}>
            <Ionicons name="trash-outline" size={24} color={theme.sectionF.textSecondary} />
          </TouchableOpacity>
          <Svg style={styles.canvas}>
            {paths.map((pathData, index) => (
              <Path
                key={index}
                d={pathData}
                stroke={theme.sectionF.text}
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </Svg>
        </View>
        <Text style={styles.instructionText}>Draw on the open space above</Text>
      </Animated.View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  canvasContainer: {
    marginTop: theme.spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  canvasWrapper: {
    width: '100%',
    height: 320,
    backgroundColor: 'white',
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    position: 'relative',
   
  },
  trashButton: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    zIndex: 10,
    padding: theme.spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: theme.borderRadius.full,
  },
  canvas: {
    width: '100%',
    height: '100%',
  },
  instructionText: {
    fontSize: theme.typography.fontSizeMD,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionF.textSecondary,
    textAlign: 'center',
  },
});
