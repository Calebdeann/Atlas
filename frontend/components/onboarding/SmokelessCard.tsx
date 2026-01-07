import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableWithoutFeedback, Animated } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Card aspect ratio - centralized here for consistency
export const SMOKELESS_CARD_ASPECT_RATIO = 310 / 190; // Width : Height (1.89:1)
export const SMOKELESS_CARD_DEFAULT_WIDTH = Math.min(340, SCREEN_WIDTH * 0.8);

// Gradient overlay opacity (0-1, where 1 is fully opaque)
const GRADIENT_OVERLAY_OPACITY = 0.8;

export interface SmokelessCardData {
  name: string;
  quitDate: Date;
  yearsReclaimed?: number;
  badges?: string[]; // Future: icon identifiers
  achievementCount?: number;
  gradientColors?: readonly [string, string, string]; // 3-color diagonal gradient
  textureVariant?: 1 | 2 | 3 | 4 | 5; // Optional specific texture variant (1-5)
}

interface SmokelessCardProps {
  data: SmokelessCardData;
  width?: number; // Optional width override, height auto-calculated from aspect ratio
}

// Texture image sources
const TEXTURES = {
  1: require('../../assets/images/texture1.png'),
  2: require('../../assets/images/texture2.png'),
  3: require('../../assets/images/texture3.png'),
  4: require('../../assets/images/texture4.png'),
  5: require('../../assets/images/texture5.png'),
};

// Premium, sophisticated gradient presets - mature, muted tones
export const CARD_GRADIENTS = {
  slate: ['#64748B', '#475569', '#334155'] as const, // Sophisticated slate gray
  charcoal: ['#6B7280', '#5B6370', '#4B5563'] as const, // Medium charcoal
  navy: ['#3B5998', '#2D4373', '#1E3050'] as const, // Classic navy blue
  stone: ['#A8A29E', '#78716C', '#57534E'] as const, // Warm stone gray
  steel: ['#94A3B8', '#64748B', '#475569'] as const, // Modern steel blue
  bronze: ['#B8997A', '#9A7B5B', '#7A5D3D'] as const, // Warm bronze
  sage: ['#84A98C', '#6B8E74', '#52796F'] as const, // Muted sage green
  silver: ['#D1D5DB', '#9CA3AF', '#6B7280'] as const, // Refined silver
  espresso: ['#6D5D4E', '#5A4A3E', '#483C32'] as const, // Rich espresso
  midnight: ['#1E3A5F', '#172B4D', '#0F1D32'] as const, // Deep midnight blue
  graphite: ['#737373', '#5C5C5C', '#4A4A4A'] as const, // Modern graphite
} as const;

const calculateTimeSince = (quitDate: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - quitDate.getTime();

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30.44); // Average month length
  const years = Math.floor(days / 365.25);

  // Calculate remaining time for detailed display
  const remainingHours = hours % 24;
  const remainingMinutes = minutes % 60;

  // Primary display unit
  let primaryValue: number;
  let primaryUnit: string;

  if (years > 0) {
    primaryValue = years;
    primaryUnit = years === 1 ? 'year' : 'years';
  } else if (months > 0) {
    primaryValue = months;
    primaryUnit = months === 1 ? 'month' : 'months';
  } else if (days > 0) {
    primaryValue = days;
    primaryUnit = days === 1 ? 'day' : 'days';
  } else if (hours > 0) {
    primaryValue = hours;
    primaryUnit = hours === 1 ? 'hour' : 'hours';
  } else if (minutes > 0) {
    primaryValue = minutes;
    primaryUnit = minutes === 1 ? 'minute' : 'minutes';
  } else {
    primaryValue = seconds;
    primaryUnit = seconds === 1 ? 'second' : 'seconds';
  }

  return {
    value: primaryValue,
    unit: primaryUnit,
    days,
    hours: remainingHours,
    minutes: remainingMinutes,
  };
};

// Calculate cigarettes avoided (assuming 20/day average smoker)
const calculateCigarettesAvoided = (quitDate: Date): number => {
  const now = new Date();
  const diffMs = now.getTime() - quitDate.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.floor(days * 20); // 20 cigarettes per day average
};

export const SmokelessCard: React.FC<SmokelessCardProps> = ({ data, width }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Update timer every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 10,
      friction: 25,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 150,
      friction: 25,
    }).start();
  };

  const timeSince = calculateTimeSince(data.quitDate);
  const cigarettesAvoided = calculateCigarettesAvoided(data.quitDate);

  // Calculate live seconds
  const now = currentTime;
  const diffMs = now.getTime() - data.quitDate.getTime();
  const totalSeconds = Math.floor(diffMs / 1000);
  const seconds = totalSeconds % 60;

  // Get initials for badge
  const getInitials = (name: string): string => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return parts[0][0] + parts[1][0];
    }
    return parts[0][0];
  };

  // Use custom gradient or default
  const gradientColors = data.gradientColors || ['#F5F7FA', '#E8EDF2', '#FFFFFF'];

  // Calculate dimensions based on aspect ratio
  const cardWidth = width || SMOKELESS_CARD_DEFAULT_WIDTH;
  const cardHeight = cardWidth / SMOKELESS_CARD_ASPECT_RATIO;

  // Select texture: use provided variant or default to 1
  const textureVariant = data.textureVariant || 1;
  const textureSource = TEXTURES[textureVariant];

  // Convert opacity (0-1) to hex suffix (00-FF)
  const opacityHex = Math.round(GRADIENT_OVERLAY_OPACITY * 255).toString(16).toUpperCase().padStart(2, '0');

  // Add transparency to gradient colors
  const transparentGradientColors = [
    `${gradientColors[0]}${opacityHex}`,
    `${gradientColors[1]}${opacityHex}`,
    `${gradientColors[2]}${opacityHex}`,
  ] as const;

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          width: cardWidth,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableWithoutFeedback
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={[styles.card, { width: cardWidth, height: cardHeight }]}>
          <Image
            source={textureSource}
            style={styles.textureBackground}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={0}
          />
          <LinearGradient
            colors={transparentGradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientOverlay}
          >
              <View style={styles.cardContent}>
          {/* Left Column - Stats, Name */}
          <View style={styles.leftColumn}>
            <View style={styles.achievementsList}>
              {data.yearsReclaimed !== undefined && data.yearsReclaimed > 0 && (
                <View style={styles.achievementPill}>
                  <Text style={styles.achievementLabel}>⭐ LIFE REGAINED</Text>
                  <Text style={styles.achievementValue}>
                    {data.yearsReclaimed.toFixed(1)} {data.yearsReclaimed === 1 ? 'yr' : 'yrs'}
                  </Text>
                </View>
              )}

              {cigarettesAvoided > 0 && (
                <View style={styles.achievementPill}>
                  <Text style={styles.achievementLabel}>🚭 AVOIDED</Text>
                  <Text style={styles.achievementValue}>~{cigarettesAvoided}</Text>
                </View>
              )}

              {data.achievementCount !== undefined && data.achievementCount > 0 && (
                <View style={styles.achievementPill}>
                  <Text style={styles.achievementLabel}>🏆 MILESTONES</Text>
                  <Text style={styles.achievementValue}>{data.achievementCount}</Text>
                </View>
              )}
            </View>

            <Text style={styles.cardholderName}>{data.name}</Text>
          </View>

          {/* Right Column - Big Number, Brand, Date+Timer */}
          <View style={styles.rightColumn}>
            <View style={styles.heroDisplay}>
              <Text style={styles.heroNumber}>{timeSince.value}</Text>
              <Text style={styles.heroUnit}>{timeSince.unit}</Text>
              <Text style={styles.brandName}>SMOKELESS</Text>
            </View>

            <View style={styles.rightBottomSection}>
              <Text style={styles.sinceDate}>
                Since {data.quitDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </Text>
              <View style={styles.timerDisplay}>
                <Text style={styles.timerText} numberOfLines={1}>
                  {timeSince.days}d {timeSince.hours}h {timeSince.minutes}m {seconds}s
                </Text>
              </View>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    </TouchableWithoutFeedback>
  </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'visible',
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  textureBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  // Credit card two-column layout
  cardContent: {
    flexDirection: 'row',
    gap: 20,
    padding: 20,
    height: '100%',
  },
  // Left Column - Brand, Achievements, Name
  leftColumn: {
    flex: 1,
    justifyContent: 'space-between',
    height: '100%',
  },
  brandName: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(0, 0, 0, 0.4)',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    marginTop: 4,
    textAlign: 'right',
  },
  achievementsList: {
    gap: 6,
  },
  achievementPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  achievementLabel: {
    fontSize: 7,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  achievementValue: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.1,
  },
  cardholderName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  // Right Column - Big Number, Timer, Date
  rightColumn: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
  },
  heroDisplay: {
    alignItems: 'flex-end',
  },
  heroNumber: {
    fontSize: 52,
    fontWeight: '900',
    color: '#000000',
    lineHeight: 52,
    letterSpacing: -2.5,
  },
  heroUnit: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.2,
    textTransform: 'uppercase',
    marginTop: -2,
  },
  rightBottomSection: {
    alignItems: 'flex-end',
    gap: 6,
  },
  sinceDate: {
    fontSize: 9,
    fontWeight: '600',
    color: 'rgba(0, 0, 0, 0.4)',
    letterSpacing: 0.2,
    textAlign: 'right',
  },
  timerDisplay: {
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  timerText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
});
