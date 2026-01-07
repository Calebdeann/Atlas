import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { brandColors, theme } from '../../constants/theme';

const { width: screenWidth } = Dimensions.get('window');
const MAX_BUBBLE_WIDTH = screenWidth * 0.85; // Max 85% of screen width

interface SpeechBubbleProps {
  text: string;
  animate?: boolean; // Whether to show typing animation
  typingSpeed?: number; // Milliseconds per character (default: 35)
  onAnimationComplete?: () => void; // Callback when typing animation finishes
  position?: 'above' | 'right'; // Position relative to Lessly
  maxWidth?: number; // Max width of bubble
  style?: any;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  text,
  animate = true,
  typingSpeed = 35,
  onAnimationComplete,
  position = 'above',
  maxWidth,
  style,
}) => {
  const [displayedText, setDisplayedText] = useState(animate ? '' : text);
  const [isComplete, setIsComplete] = useState(!animate);
  const [textWidth, setTextWidth] = useState<number | undefined>(undefined);
  const scale = useSharedValue(animate ? 0.8 : 1);
  const opacity = useSharedValue(animate ? 0 : 1);

  // Animation for bubble appearing
  useEffect(() => {
    if (animate) {
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 200 });
    }
  }, [animate]);

  // Typing animation
  useEffect(() => {
    if (!animate) {
      setDisplayedText(text);
      setIsComplete(true);
      return;
    }

    setDisplayedText('');
    setIsComplete(false);
    let currentIndex = 0;

    const typeNextChar = () => {
      if (currentIndex < text.length) {
        const char = text[currentIndex];
        setDisplayedText(text.substring(0, currentIndex + 1));

        // Play haptic feedback for each character (skip spaces for subtlety)
        if (char !== ' ') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        currentIndex++;

        // Variable delay based on punctuation
        let delay = typingSpeed;
        if (char === '.' || char === '!' || char === '?') {
          delay = typingSpeed * 4; // Pause at end of sentences
        } else if (char === ',') {
          delay = typingSpeed * 2; // Short pause at commas
        }

        setTimeout(typeNextChar, delay);
      } else {
        setIsComplete(true);
        onAnimationComplete?.();
      }
    };

    // Start typing after a brief delay
    const startTimer = setTimeout(typeNextChar, 300);

    return () => {
      clearTimeout(startTimer);
    };
  }, [text, animate, typingSpeed, onAnimationComplete]);

  const animatedBubbleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const isRightPosition = position === 'right';

  return (
    <Animated.View
      style={[
        styles.container,
        isRightPosition && styles.containerRight,
        animatedBubbleStyle,
        maxWidth && { maxWidth },
        style,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isRightPosition && styles.bubbleRight,
          { maxWidth: maxWidth || MAX_BUBBLE_WIDTH },
        ]}
      >
        <Text
          onTextLayout={e => {
            // Only measure once typing is complete to avoid feedback loop
            if (!isComplete) return;
            if (textWidth !== undefined) return; // Already measured
            const maxLineWidth = e.nativeEvent.lines.reduce(
              (m, l) => Math.max(m, l.width),
              0
            );
            setTextWidth(maxLineWidth);
          }}
          style={[
            styles.text,
            isRightPosition && styles.textRight,
            textWidth !== undefined && { width: textWidth },
          ]}
        >
          {displayedText}
          {animate && !isComplete && <Text style={styles.cursor}>|</Text>}
        </Text>
      </View>
      {/* Tail - positioned relative to screen center */}
      <View
        style={[
          styles.tail,
          isRightPosition ? styles.tailRight : styles.tailAbove,
          !isRightPosition && { left: '50%', marginLeft: -12 },
        ]}
      />
      <View
        style={[
          styles.tailInner,
          isRightPosition ? styles.tailInnerRight : styles.tailInnerAbove,
          !isRightPosition && { left: '50%', marginLeft: -9 },
        ]}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 8,
  },
  containerRight: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    marginBottom: 0,
    marginLeft: 8,
  },
  bubble: {
    alignSelf: 'center',
    backgroundColor: brandColors.speechBubble.background,
    borderWidth: 3,
    borderColor: brandColors.speechBubble.border,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: brandColors.speechBubble.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    minHeight: 52,
  },
  bubbleRight: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  text: {
    fontSize: 18,
    fontWeight: '600',
    color: brandColors.text,
    lineHeight: 24,
    textAlign: 'center',
    alignSelf: 'center',
  },
  textRight: {
    textAlign: 'left',
  },
  cursor: {
    fontSize: 18,
    fontWeight: '600',
    color: brandColors.text,
    opacity: 0.5,
    marginLeft: 1,
  },
  // Tail shadow (positioned 4px below to match bubble shadow)
  tailShadow: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: brandColors.speechBubble.shadow,
  },
  tailShadowAbove: {
    bottom: -18, // -14 (tail height) - 4 (shadow offset)
    left: '50%',
    marginLeft: -12,
  },
  tailShadowRight: {
    bottom: 'auto',
    top: 18, // 14 (tail top) + 4 (shadow offset on y-axis)
    left: -14,
    borderLeftWidth: 0,
    borderRightWidth: 14,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: brandColors.speechBubble.shadow,
  },
  // Tail pointing down (for above position)
  tail: {
    position: 'absolute',
    bottom: -14,
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: brandColors.speechBubble.border,
  },
  tailAbove: {
    bottom: -14,
    left: '50%',
    marginLeft: -12,
  },
  tailInner: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 11,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: brandColors.speechBubble.background,
  },
  tailInnerAbove: {
    bottom: -8,
    left: '50%',
    marginLeft: -9,
  },
  // Tail pointing left (for right position)
  tailRight: {
    bottom: 'auto',
    top: 14,
    left: -14,
    borderLeftWidth: 0,
    borderRightWidth: 14,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: brandColors.speechBubble.border,
  },
  tailInnerRight: {
    bottom: 'auto',
    top: 17,
    left: -8,
    borderLeftWidth: 0,
    borderRightWidth: 11,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: brandColors.speechBubble.background,
  },
});

export default SpeechBubble;
