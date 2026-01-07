import React, { ReactNode, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown, FadeOut, useAnimatedStyle, withTiming, withDelay, runOnJS } from 'react-native-reanimated';
import { theme, getSectionTheme } from '../../constants/theme';
import { useOnboarding } from '../../contexts/OnboardingContext';

const { width, height } = Dimensions.get('window');

interface PhaseTemplateProps {
  // Visual
  imagePath?: string;
  imageDescription?: string; // Comment for what image should be here
  gradientColors?: readonly string[]; // Background gradient colors for mask effect
  gradientStrength?: number; // 0-1: Controls opacity of the gradient edges (default: 1 = full opacity)
  gradientSpread?: number; // 0-1: Controls how far the gradient extends (default: 0.35 = 35% from edges)
  textColor?: string; // Color for all text (default: white)
  textSecondaryColor?: string; // Color for secondary text (default: white with opacity)

  // Image Transition (for A1-style transitions)
  images?: string[]; // Array of images for transition effect (overrides imagePath if provided)

  imageTransitionDelay?: number; // Delay before starting image transition (ms)
  imageTransitionDuration?: number; // Duration of crossfade between images (ms)
  imageFadeDuration?: number; // Duration of initial image fade-in (ms)
  headerDelayBeforeImage?: number; // Delay for header to appear before second image (ms)

  // Content
  headerText?: string; // Large title at the top of the page
  headerSubtext?: string; // Subtitle below the header
  title?: string; // Text below the image (legacy support)
  titleFontSize?: number; // Custom font size for title (default: 34)
  titleFontWeight?: 'ExtraLight' | 'Light' | 'Regular' | 'Medium' | 'SemiBold' | 'Bold'; // Font weight for title (default: Medium)
  titleMarginBottom?: number; // Custom margin bottom for title (default: theme.spacing.md)
  subtitle?: string; // Additional text below title (legacy support)
  subtitleFontSize?: number; // Custom font size for subtitle (default: fontSizeMD from theme)
  subtitleFontWeight?: 'ExtraLight' | 'Light' | 'Regular' | 'Medium' | 'SemiBold' | 'Bold'; // Font weight for subtitle (default: Medium)
  subtitleOpacity?: number; // Opacity for subtitle (default: 0.9)
  body?: ReactNode; // Body text (legacy support)
  footerText?: string; // Small text above the continue button

  // Layout
  imageSize?: 'extrasmall' | 'small' | 'medium' | 'semilarge' | 'large' | 'full';
  textAlign?: 'left' | 'center';
  topPadding?: number; // Top padding in pixels to push all content down from the top
  imageVerticalPadding?: number; // Padding in pixels for top and bottom of image wrapper
  imageVerticalOffset?: number; // Vertical offset in pixels (positive = push down, negative = pull up)

  // Animation Control
  delayFooterButton?: boolean; // If true, delays footer button appearance until after transitions
  continueButtonAppearDelay?: number; // Delay in ms before continue button appears (overrides delayFooterButton timing)
  titleAppearDelay?: number; // Delay in ms before title (below image) appears - syncs with image transition
  subtitleAppearDelay?: number; // Delay in ms before subtitle appears (if not provided, defaults to titleAppearDelay + 100)
  onTransitionComplete?: () => void; // Callback when all transitions complete

  // Custom content area (for forms, etc.)
  children?: ReactNode;

  // Button text
  buttonText?: string; // Text to display on the continue button (default: 'Continue')
  hideButton?: boolean; // If true, hides the continue button entirely

  // Layout overrides
  contentPaddingHorizontal?: number; // Override horizontal padding for content area (default: theme.spacing.md)
  scrollable?: boolean; // Whether the content should be scrollable (default: true)
}

// Helper to detect section from gradient colors
const detectSectionFromGradient = (gradientColors?: readonly string[]): string | null => {
  if (!gradientColors || gradientColors.length === 0) return null;

  const firstColor = gradientColors[0].toLowerCase();

  // Section A: dark colors (#121212)
  if (firstColor.includes('#121212') || firstColor.includes('#1a1a1d')) {
    return 'A';
  }
  // Section B: light blue/grey (#f5f7f8)
  if (firstColor.includes('#f5f7f8') || firstColor.includes('#f0f4f8')) {
    return 'B';
  }
  // Section C: white (#ffffff, #f5f7fa)
  if (firstColor.includes('#ffffff') || firstColor.includes('#f5f7fa')) {
    return 'C';
  }
  // Section D: deep blue (#0f172a, #1e293b)
  if (firstColor.includes('#0f172a') || firstColor.includes('#1e293b')) {
    return 'D';
  }
  // Section E: white with gold tint (#fffbf0)
  if (firstColor.includes('#fffbf0')) {
    return 'E';
  }

  return null;
};

export const PhaseTemplate: React.FC<PhaseTemplateProps> = ({
  imagePath,
  gradientColors,
  gradientStrength = 1,
  gradientSpread = 0.35,
  textColor,
  textSecondaryColor,
  images,
  imageTransitionDelay = 2000,
  imageTransitionDuration = 1000,
  imageFadeDuration = 600,
  headerDelayBeforeImage = 800,
  headerText,
  headerSubtext,
  title,
  titleFontSize = 30,
  titleFontWeight = 'SemiBold',
  titleMarginBottom,
  subtitle,
  subtitleFontSize = 16,
  subtitleFontWeight = 'Regular',
  subtitleOpacity = 0.6,
  body,
  footerText,
  imageSize = 'medium',
  textAlign = 'center',
  topPadding = 0,
  imageVerticalPadding = 0,
  imageVerticalOffset = 0,
  delayFooterButton = false,
  continueButtonAppearDelay,
  titleAppearDelay = 0,
  subtitleAppearDelay,
  onTransitionComplete,
  children,
  buttonText = 'Continue',
  hideButton = false,
  contentPaddingHorizontal,
  scrollable = true,
}) => {
  const { setButtonAppearDelay, setButtonText } = useOnboarding();

  // Auto-detect section and set appropriate text colors if not explicitly provided
  const detectedSection = detectSectionFromGradient(gradientColors);
  const sectionTheme = detectedSection ? getSectionTheme(detectedSection) : null;

  const finalTextColor = textColor || sectionTheme?.text || theme.common.white;
  const finalTextSecondaryColor = textSecondaryColor || sectionTheme?.textSecondary || finalTextColor;

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showFooter, setShowFooter] = useState(!delayFooterButton && continueButtonAppearDelay === undefined);
  const hasTransition = images && images.length > 1;

  // Set the button appear delay and button text in the context whenever they change
  useEffect(() => {
    setButtonAppearDelay(continueButtonAppearDelay || 0);
    setButtonText(buttonText);
  }, [continueButtonAppearDelay, buttonText, setButtonAppearDelay, setButtonText]);

  useEffect(() => {
    // Handle continueButtonAppearDelay separately
    if (continueButtonAppearDelay !== undefined) {
      const buttonTimer = setTimeout(() => {
        setShowFooter(true);
      }, continueButtonAppearDelay);

      return () => clearTimeout(buttonTimer);
    }
  }, [continueButtonAppearDelay]);

  useEffect(() => {
    if (!hasTransition) {
      // For single image mode, handle delayFooterButton with titleAppearDelay
      if (delayFooterButton && continueButtonAppearDelay === undefined) {
        const delay = imageFadeDuration + titleAppearDelay + 600; // Image fade + title appear + title fade duration
        const footerTimer = setTimeout(() => {
          setShowFooter(true);
        }, delay);

        return () => clearTimeout(footerTimer);
      }
      return;
    }

    // Sequence: Image1 appears -> Header appears -> Image2 crossfades -> Footer appears
    const headerTimer = setTimeout(() => {
      // Header appears (handled by headerText delay)
    }, headerDelayBeforeImage);

    const imageTransitionTimer = setTimeout(() => {
      setCurrentImageIndex(1);
    }, headerDelayBeforeImage + imageTransitionDelay);

    const footerTimer = setTimeout(() => {
      if (delayFooterButton && continueButtonAppearDelay === undefined) {
        setShowFooter(true);
      }
      onTransitionComplete?.();
    }, headerDelayBeforeImage + imageTransitionDelay + imageTransitionDuration + 200);

    return () => {
      clearTimeout(headerTimer);
      clearTimeout(imageTransitionTimer);
      clearTimeout(footerTimer);
    };
  }, [hasTransition, headerDelayBeforeImage, imageTransitionDelay, imageTransitionDuration, imageFadeDuration, titleAppearDelay, delayFooterButton, continueButtonAppearDelay, onTransitionComplete]);
  const getImageHeight = () => {
    switch (imageSize) {
      case 'extrasmall':
        return height * 0.2;
        case 'small':
        return height * 0.28;
      case 'medium':
        return height * 0.35;
      case 'semilarge':
        return height * 0.4;
      case 'large':
        return height * 0.45;
      case 'full':
        return height * 0.6;
      default:
        return height * 0.35;
    }
  };

  // Use the middle color for a smooth blend (image is typically in middle of screen)
  const middleColor = gradientColors?.[0] || '#0D0D0F';

  // Calculate opacity values based on gradient strength (0-1)
  const opacities = [
    'FF', // 100%
    Math.round(0.94 * gradientStrength * 255).toString(16).padStart(2, '0').toUpperCase(),
    Math.round(0.80 * gradientStrength * 255).toString(16).padStart(2, '0').toUpperCase(),
    Math.round(0.60 * gradientStrength * 255).toString(16).padStart(2, '0').toUpperCase(),
    Math.round(0.40 * gradientStrength * 255).toString(16).padStart(2, '0').toUpperCase(),
    Math.round(0.20 * gradientStrength * 255).toString(16).padStart(2, '0').toUpperCase(),
    '00', // transparent
  ];

  const content = (
    <>
        {/* Header text at top */}
        {headerText && (
          <Animated.View
            entering={FadeIn.delay(hasTransition ? headerDelayBeforeImage : 100).duration(600)}
            style={[styles.headerContainer, { alignItems: textAlign === 'center' ? 'center' : 'flex-start' }]}
          >
            <Text style={[styles.headerText, { textAlign, color: finalTextColor }]}>
              {headerText}
            </Text>
          </Animated.View>
        )}

        {/* Header subtext */}
        {headerSubtext && (
          <Animated.View
            entering={FadeIn.delay(200).duration(600)}
            style={[styles.headerSubtextContainer, { alignItems: textAlign === 'center' ? 'center' : 'flex-start' }]}
          >
            <Text style={[styles.headerSubtextStyle, { textAlign, color: finalTextSecondaryColor }]}>
              {headerSubtext}
            </Text>
          </Animated.View>
        )}

        {/* Image with blur edges */}
        {(imagePath || images) && (
          <Animated.View
            entering={FadeIn.duration(imageFadeDuration)}
            style={[
              styles.imageWrapper,
              {
                paddingVertical: imageVerticalPadding,
                marginTop: imageVerticalOffset,
              }
            ]}
          >
            <View style={styles.imageContainer}>
              {/* If transition mode, render both images with crossfade */}
              {hasTransition ? (
                <>
                  {/* Base image to maintain height */}
                  <Image
                    source={images![0]}
                    style={[styles.image, { opacity: 0, height: getImageHeight() }]}
                    contentFit="cover"
                  />

                  {/* First image - absolutely positioned over base */}
                  {currentImageIndex === 0 && (
                    <Animated.View
                      key="image-1"
                      entering={FadeIn.duration(imageFadeDuration)}
                      exiting={FadeOut.duration(imageTransitionDuration)}
                      style={[styles.absoluteImage, { zIndex: 2 }]}
                    >
                      <Image
                        source={images![0]}
                        style={[styles.image, { height: getImageHeight() }]}
                        contentFit="cover"
                        transition={300}
                      />
                    </Animated.View>
                  )}

                  {/* Second image - absolutely positioned over base */}
                  {currentImageIndex === 1 && (
                    <Animated.View
                      key="image-2"
                      entering={FadeIn.duration(imageTransitionDuration)}
                      style={[styles.absoluteImage, { zIndex: 2 }]}
                    >
                      <Image
                        source={images![1]}
                        style={[styles.image, { height: getImageHeight() }]}
                        contentFit="cover"
                        transition={300}
                      />
                    </Animated.View>
                  )}
                </>
              ) : (
                // Regular single image mode
                <Image
                  source={images?.[0] || imagePath}
                  style={[styles.image, { height: getImageHeight() }]}
                  contentFit="cover"
                  transition={300}
                />
              )}

              {/* Gradient overlays (same for both modes) - Must be above images */}
              {/* Top edge fade */}
              <LinearGradient
                colors={[
                  `${middleColor}${opacities[0]}`,
                  `${middleColor}${opacities[1]}`,
                  `${middleColor}${opacities[2]}`,
                  `${middleColor}${opacities[3]}`,
                  `${middleColor}${opacities[4]}`,
                  `${middleColor}${opacities[5]}`,
                  `${middleColor}${opacities[6]}`
                ]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: gradientSpread }}
                style={[styles.radialOverlay, { zIndex: 10 }]}
                pointerEvents="none"
              />
              {/* Bottom edge fade */}
              <LinearGradient
                colors={[
                  `${middleColor}${opacities[6]}`,
                  `${middleColor}${opacities[5]}`,
                  `${middleColor}${opacities[4]}`,
                  `${middleColor}${opacities[3]}`,
                  `${middleColor}${opacities[2]}`,
                  `${middleColor}${opacities[1]}`,
                  `${middleColor}${opacities[0]}`
                ]}
                start={{ x: 0.5, y: 1 - gradientSpread }}
                end={{ x: 0.5, y: 1 }}
                style={[styles.radialOverlay, { zIndex: 10 }]}
                pointerEvents="none"
              />
              {/* Left edge fade */}
              <LinearGradient
                colors={[
                  `${middleColor}${opacities[0]}`,
                  `${middleColor}${opacities[1]}`,
                  `${middleColor}${opacities[2]}`,
                  `${middleColor}${opacities[3]}`,
                  `${middleColor}${opacities[4]}`,
                  `${middleColor}${opacities[5]}`,
                  `${middleColor}${opacities[6]}`
                ]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: gradientSpread * 0.85, y: 0.5 }}
                style={[styles.radialOverlay, { zIndex: 10 }]}
                pointerEvents="none"
              />
              {/* Right edge fade */}
              <LinearGradient
                colors={[
                  `${middleColor}${opacities[6]}`,
                  `${middleColor}${opacities[5]}`,
                  `${middleColor}${opacities[4]}`,
                  `${middleColor}${opacities[3]}`,
                  `${middleColor}${opacities[2]}`,
                  `${middleColor}${opacities[1]}`,
                  `${middleColor}${opacities[0]}`
                ]}
                start={{ x: 1 - (gradientSpread * 0.85), y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={[styles.radialOverlay, { zIndex: 10 }]}
                pointerEvents="none"
              />

            </View>
          </Animated.View>
        )}

        {/* Content */}
        <View style={[
          styles.content,
          {
            alignItems: textAlign === 'center' ? 'center' : 'flex-start',
            paddingHorizontal: contentPaddingHorizontal !== undefined ? contentPaddingHorizontal : theme.spacing.md,
          }
        ]}>
        {title && (
          <Animated.View entering={FadeIn.delay(titleAppearDelay).duration(600)}>
            <Text style={[styles.title, {
              textAlign,
              fontSize: titleFontSize,
              lineHeight: titleFontSize * 1.2,
              fontWeight: titleFontWeight === 'Bold' ? '700' : titleFontWeight === 'SemiBold' ? '600' : titleFontWeight === 'Medium' ? '500' : titleFontWeight === 'Light' ? '300' : titleFontWeight === 'ExtraLight' ? '200' : '400',
              marginBottom: titleMarginBottom ?? theme.spacing.md,
              color: finalTextColor
            }]}>
              {title}
            </Text>
          </Animated.View>
        )}

        {subtitle && (
          <Animated.View entering={FadeIn.delay(subtitleAppearDelay !== undefined ? subtitleAppearDelay : (titleAppearDelay > 0 ? titleAppearDelay + 100 : 200)).duration(600)}>
            <Text style={[styles.subtitle, {
              textAlign,
              fontSize: subtitleFontSize,
              lineHeight: subtitleFontSize * 1.5,
              fontWeight: subtitleFontWeight === 'Bold' ? '700' : subtitleFontWeight === 'SemiBold' ? '600' : subtitleFontWeight === 'Medium' ? '500' : subtitleFontWeight === 'Light' ? '300' : subtitleFontWeight === 'ExtraLight' ? '200' : '400',
              opacity: subtitleOpacity,
              color: finalTextSecondaryColor
            }]}>
              {subtitle}
            </Text>
          </Animated.View>
        )}

        {body && (
          <Animated.View entering={FadeIn.delay(titleAppearDelay > 0 ? titleAppearDelay + 200 : 300).duration(600)}>
            <View style={styles.bodyContainer}>
              {typeof body === 'string' ? (
                <Text style={[styles.body, { textAlign, color: finalTextSecondaryColor }]}>{body}</Text>
              ) : (
                body
              )}
            </View>
          </Animated.View>
        )}

        {children && (
          <View style={styles.childrenContainer}>
            {children}
          </View>
        )}
      </View>

      {/* Footer text above button */}
      {!hideButton && footerText && showFooter && (
        <Animated.View
          entering={FadeIn.delay(delayFooterButton ? 0 : 400).duration(600)}
          style={[styles.footerTextContainer, { alignItems: textAlign === 'center' ? 'center' : 'flex-start' }]}
        >
          <Text style={[styles.footerTextStyle, { textAlign, color: finalTextSecondaryColor }]}>
            {footerText}
          </Text>
        </Animated.View>
      )}
    </>
  );

  return (
    <View style={styles.container}>
      {scrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: topPadding }
          ]}
          showsVerticalScrollIndicator={false}
          bounces={true}
        >
          {content}
        </ScrollView>
      ) : (
        <View style={[styles.scrollContent, { paddingTop: topPadding }]}>
          {content}
        </View>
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
  headerContainer: {
    width: '100%',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xl * 2,
    paddingBottom: theme.spacing.md,
  },
  headerText: {
    fontSize: 27,
    fontWeight: '400',
    color: theme.common.white,
    lineHeight: 38,
  },
  headerSubtextContainer: {
    width: '100%',
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  headerSubtextStyle: {
    fontSize: theme.typography.fontSizeMD,
    fontWeight: '400',
    color: theme.common.white,
    opacity: 0.7,
    lineHeight: theme.typography.fontSizeMD * theme.typography.lineHeightNormal,
  },
  footerTextContainer: {
    width: '100%',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  footerTextStyle: {
    fontSize: theme.typography.fontSizeSM,
    fontWeight: '400',
    color: theme.common.white,
    opacity: 0.7,
    lineHeight: theme.typography.fontSizeSM * theme.typography.lineHeightNormal,
  },
  imageWrapper: {
    width: '100%',
    marginBottom: theme.spacing.md,
  },
  imageContainer: {
    width: '100%',
    position: 'relative',
    alignItems: 'center',
  },
  image: {
    width: '100%',
  },
  absoluteImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  radialOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    paddingTop: 0,
    paddingBottom: theme.spacing.lg,
    marginTop: 0,
  },
  title: {
    fontSize: 34,
    fontWeight: '600',
    color: theme.common.white,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: theme.typography.fontSizeMD,
    fontWeight: '500',
    color: theme.common.white,
    opacity: 0.9,
    marginBottom: theme.spacing.md,
    lineHeight: 24,
  },
  bodyContainer: {
    marginTop: 0,
  },
  body: {
    fontSize: theme.typography.fontSizeSM,
    fontWeight: '400',
    color: theme.common.white,
    opacity: 0.85,
    lineHeight: theme.typography.fontSizeSM * theme.typography.lineHeightRelaxed,
  },
  childrenContainer: {
    flex: 1,
    marginTop: theme.spacing.sm,
    width: '100%',
  },
});
