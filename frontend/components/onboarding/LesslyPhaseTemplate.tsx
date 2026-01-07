import React, { ReactNode, useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SpeechBubble } from './SpeechBubble';
import { useOnboarding } from '../../contexts/OnboardingContext';
import { brandColors, theme } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

// Lessly pose types - matches actual images in assets/images/lessly/
export type LesslyPose =
  // Original poses
  | 'waving'      // Friendly wave, greeting
  | 'thinking'    // Contemplative, pondering
  | 'happy'       // Celebrating, positive feedback
  | 'sad'         // Showing concern, empathy
  | 'smoking'     // Unhealthy state (holding cigarette)
  | 'coughing'    // Showing negative effects
  | 'question'    // Asking questions
  | 'proud'       // Satisfied, at peace
  | 'burn'        // Satisfied, at peace
  // New poses
  | 'listening'   // Hand behind ear, curious, leaning in
  | 'nodding'     // Understanding nod, hand on chest, empathetic
  | 'pointing'    // Pointing at viewer, confident smile
  | 'cheering'    // Arms overhead, victory celebration
  | 'thumbs-up'   // Thumbs up, hand on hip, encouraging
  | 'surprised'   // Wide eyes, hands near face, amazed wow
  | 'determined'  // Fists clenched, forward lean, fierce focus
  | 'explaining'  // Finger up making a point, teaching gesture
  | 'supportive'  // Reaching out with open palm, caring
  | 'arms-crossed'; // Arms crossed, knowing smirk, confident

const LESSLY_IMAGES: Record<LesslyPose, any> = {
  // Original poses
  waving: require('../../assets/images/lessly/waving.png'),
  thinking: require('../../assets/images/lessly/thinking.png'),
  happy: require('../../assets/images/lessly/happy.png'),
  sad: require('../../assets/images/lessly/sad.png'),
  smoking: require('../../assets/images/lessly/smoking.png'),
  coughing: require('../../assets/images/lessly/coughing.png'),
  question: require('../../assets/images/lessly/question.png'),
  proud: require('../../assets/images/lessly/proud.png'),
  burn: require('../../assets/images/lessly/burn.png'),
  // New poses
  listening: require('../../assets/images/lessly/listening.png'),
  nodding: require('../../assets/images/lessly/nodding.png'),
  pointing: require('../../assets/images/lessly/pointing.png'),
  cheering: require('../../assets/images/lessly/cheering.png'),
  'thumbs-up': require('../../assets/images/lessly/thumbs-up.png'),
  surprised: require('../../assets/images/lessly/surprised.png'),
  determined: require('../../assets/images/lessly/determined.png'),
  explaining: require('../../assets/images/lessly/explaining.png'),
  supportive: require('../../assets/images/lessly/supportive.png'),
  'arms-crossed': require('../../assets/images/lessly/arms-crossed.png'),
};

// Template variant types
export type LesslyTemplateVariant =
  | 'speech'    // Variant 1: Lessly centered with speech bubble above (intro screens)
  | 'question'  // Variant 2: Lessly top-left with speech bubble, content below
  | 'form';     // Variant 3: Same as question but with form slot

interface LesslyPhaseTemplateProps {
  // Core
  variant: LesslyTemplateVariant;
  pose: LesslyPose;
  speechText: string;

  // Animation
  animateTyping?: boolean; // Whether to animate the typing (default: true for speech, false for question/form)
  typingSpeed?: number; // Milliseconds per character (default: 35)
  onTypingComplete?: () => void; // Callback when typing animation finishes

  // Content (for question/form variants)
  children?: ReactNode;

  // Layout
  lesslySize?: 'small' | 'medium' | 'large'; // Size of Lessly image
  scrollable?: boolean; // Whether content should be scrollable (default: true)
  contentPadding?: number; // Horizontal padding for content area

  // Button control
  buttonText?: string; // Text for continue button
  disableButtonUntilTypingComplete?: boolean; // Disable button until typing animation completes (default: true for speech)
}

export const LesslyPhaseTemplate: React.FC<LesslyPhaseTemplateProps> = ({
  variant,
  pose,
  speechText,
  animateTyping,
  typingSpeed = 16,
  onTypingComplete,
  children,
  lesslySize = 'medium',
  scrollable = true,
  contentPadding = theme.spacing.md,
  buttonText = 'Continue',
  disableButtonUntilTypingComplete,
}) => {
  const { setButtonAppearDelay, setButtonText, setTypingComplete } = useOnboarding();
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  // Default animation behavior based on variant
  const shouldAnimateTyping = animateTyping ?? (variant === 'speech');
  const shouldDisableButton = disableButtonUntilTypingComplete ?? (variant === 'speech');

  // Handle typing completion
  const handleTypingComplete = useCallback(() => {
    setIsTypingComplete(true);
    setTypingComplete(true);
    onTypingComplete?.();
  }, [onTypingComplete, setTypingComplete]);

  // Set button text on mount
  useEffect(() => {
    setButtonText(buttonText);
  }, [buttonText, setButtonText]);

  // Handle button disable state based on typing
  useEffect(() => {
    if (shouldDisableButton && shouldAnimateTyping) {
      setTypingComplete(false);
    } else {
      setTypingComplete(true);
    }
  }, [shouldDisableButton, shouldAnimateTyping, setTypingComplete]);

  // Get Lessly image size based on prop
  const getLesslySize = () => {
    switch (lesslySize) {
      case 'small':
        return { width: 100, height: 100 };
      case 'medium':
        return { width: 150, height: 150 };
      case 'large':
        return { width: 200, height: 200 };
      default:
        return { width: 150, height: 150 };
    }
  };

  const lesslyDimensions = getLesslySize();

  // Render based on variant
  const renderContent = () => {
    switch (variant) {
      case 'speech':
        return renderSpeechVariant();
      case 'question':
      case 'form':
        return renderQuestionVariant();
      default:
        return renderSpeechVariant();
    }
  };

  // Variant 1: Speech - Lessly centered with bubble above
  const renderSpeechVariant = () => (
    <View style={styles.speechContainer}>
      {/* Speech bubble above Lessly */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.speechBubbleWrapper}>
        <SpeechBubble
          text={speechText}
          animate={shouldAnimateTyping}
          typingSpeed={typingSpeed}
          onAnimationComplete={handleTypingComplete}
          position="above"
        />
      </Animated.View>

      {/* Lessly image */}
      <Animated.View entering={FadeIn.delay(100).duration(400)}>
        <Image
          source={LESSLY_IMAGES[pose]}
          style={[styles.lesslyImage, lesslyDimensions]}
          contentFit="contain"
        />
      </Animated.View>
    </View>
  );

  // Variant 2 & 3: Question/Form - Lessly top-left with bubble, content below
  const renderQuestionVariant = () => (
    <View style={styles.questionContainer}>
      {/* Lessly and speech bubble row */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={styles.questionHeader}
      >
        {/* Lessly image (smaller) */}
        <Image
          source={LESSLY_IMAGES[pose]}
          style={[styles.lesslyImageSmall, { width: 100, height: 100 }]}
          contentFit="contain"
        />

        {/* Speech bubble to the right */}
        <View style={styles.questionBubbleWrapper}>
          <SpeechBubble
            text={speechText}
            animate={shouldAnimateTyping}
            typingSpeed={typingSpeed}
            onAnimationComplete={handleTypingComplete}
            position="right"
            maxWidth={width - 140}
          />
        </View>
      </Animated.View>

      {/* Content area below */}
      <Animated.View
        entering={FadeInDown.delay(shouldAnimateTyping ? 200 : 100).duration(400)}
        style={[styles.contentArea, { paddingHorizontal: contentPadding }]}
      >
        {children}
      </Animated.View>
    </View>
  );

  const content = renderContent();

  return (
    <View style={styles.container}>
      {scrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={true}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.scrollContent}>{content}</View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Speech variant (centered)
  speechContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: height * 0.05,
  },
  speechBubbleWrapper: {
    marginBottom: theme.spacing.md,
  },
  lesslyImage: {
    // Size set dynamically
  },

  // Question/Form variant
  questionContainer: {
    flex: 1,
    paddingTop: theme.spacing.xl,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  lesslyImageSmall: {
    marginRight: -theme.spacing.xs,
  },
  questionBubbleWrapper: {
    flex: 1,
    paddingTop: theme.spacing.sm,
  },
  contentArea: {
    flex: 1,
  },
});

export default LesslyPhaseTemplate;
