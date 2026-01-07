import React from 'react';
import { View, Text, StyleSheet, TextInput as RNTextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { theme, brandColors } from '../../constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Text input field
interface TextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  maxLength?: number;
  onEndEditing?: (text: string) => void;
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChangeText,
  placeholder,
  autoFocus = false,
  maxLength,
  onEndEditing,
}) => {
  return (
    <View style={styles.textInputWrapper}>
      <RNTextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.sectionC.textSecondary}
        style={styles.textInput}
        autoFocus={autoFocus}
        maxLength={maxLength}
        autoCapitalize="words"
        autoCorrect={false}
        onEndEditing={(e) => onEndEditing?.(e.nativeEvent.text)}
      />
    </View>
  );
};

// Timing config for smooth, subtle feel
const timingConfig = {
  duration: 100,
  easing: Easing.out(Easing.ease),
};

// Multi-select option with checkbox (rounded square)
interface MultiSelectOptionProps {
  label: string;
  selected: boolean;
  onToggle: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  emoji?: string;
}

export const MultiSelectOption: React.FC<MultiSelectOptionProps> = ({
  label,
  selected,
  onToggle,
  icon,
  emoji,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.98, timingConfig);
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, timingConfig);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[styles.optionWrapper, animatedStyle]}
    >
      <View
        style={[
          styles.multiOption,
          selected && styles.optionSelected,
        ]}
      >
        <View style={styles.optionContent}>
          {emoji ? (
            <Text style={[styles.emojiIcon, selected && styles.emojiIconSelected]}>{emoji}</Text>
          ) : icon ? (
            <Ionicons
              name={icon}
              size={20}
              color={selected ? theme.common.white : theme.sectionC.text}
              style={styles.optionIcon}
            />
          ) : null}
          <Text style={[
            styles.optionLabel,
            selected && styles.optionLabelSelected,
          ]}>
            {label}
          </Text>
        </View>

        <View
          style={[
            styles.multiCheckbox,
            selected && styles.multiCheckboxSelected,
          ]}
        >
          {selected && (
            <Text style={styles.checkmarkText}>✓</Text>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
};

// Single-select option with radio button (round circle)
interface SingleSelectOptionProps {
  label: string;
  selected: boolean;
  onSelect: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  emoji?: string;
}

export const SingleSelectOption: React.FC<SingleSelectOptionProps> = ({
  label,
  selected,
  onSelect,
  icon,
  emoji,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.98, timingConfig);
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, timingConfig);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect();
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[styles.optionWrapper, animatedStyle]}
    >
      <View
        style={[
          styles.singleOption,
          selected && styles.optionSelected,
        ]}
      >
        <View style={styles.optionContent}>
          {emoji ? (
            <Text style={[styles.emojiIcon, selected && styles.emojiIconSelected]}>{emoji}</Text>
          ) : icon ? (
            <Ionicons
              name={icon}
              size={20}
              color={selected ? theme.common.white : theme.sectionC.text}
              style={styles.optionIcon}
            />
          ) : null}
          <Text style={[
            styles.optionLabel,
            selected && styles.optionLabelSelected,
          ]}>
            {label}
          </Text>
        </View>

        <View
          style={[
            styles.singleRadio,
            selected && styles.singleRadioSelected,
          ]}
        >
          {selected && (
            <Text style={styles.checkmarkText}>✓</Text>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
};

// Grid select option (2-column layout for price/number options)
interface GridSelectOptionProps {
  label: string;
  selected: boolean;
  onSelect: () => void;
  emoji?: string;
}

export const GridSelectOption: React.FC<GridSelectOptionProps> = ({
  label,
  selected,
  onSelect,
  emoji,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.98, timingConfig);
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, timingConfig);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect();
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[styles.gridOptionWrapper, animatedStyle]}
    >
      <View
        style={[
          styles.gridOption,
          selected && styles.gridOptionSelected,
        ]}
      >
        <View style={styles.gridOptionContent}>
          {emoji && (
            <Text style={styles.gridOptionEmoji}>{emoji}</Text>
          )}
          <Text style={[
            styles.gridOptionLabel,
            selected && styles.gridOptionLabelSelected,
          ]}>
            {label}
          </Text>
        </View>
      </View>
    </AnimatedPressable>
  );
};

// Grid container for 2-column layout
interface GridSelectContainerProps {
  children: React.ReactNode;
}

export const GridSelectContainer: React.FC<GridSelectContainerProps> = ({ children }) => {
  return (
    <View style={styles.gridContainer}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  optionWrapper: {
    marginBottom: theme.spacing.md,
  },
  multiOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: brandColors.border,
    backgroundColor: brandColors.white,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  singleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: brandColors.border,
    backgroundColor: brandColors.white,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  optionSelected: {
    borderColor: brandColors.primary,
    backgroundColor: brandColors.primary,
    shadowColor: brandColors.borderDark,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    marginRight: theme.spacing.md,
  },
  emojiIcon: {
    fontSize: 20,
    marginRight: theme.spacing.md,
  },
  optionLabel: {
    fontSize: theme.typography.fontSizeMD,
    fontWeight: theme.typography.fontWeightMedium,
    color: brandColors.text,
    flex: 1,
  },
  optionLabelSelected: {
    color: theme.common.white,
    fontWeight: theme.typography.fontWeightBold,
  },
  emojiIconSelected: {
    opacity: 1,
  },
  // Multi-select checkbox (rounded square)
  multiCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.sectionC.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.sm,
    backgroundColor: theme.common.white,
  },
  multiCheckboxSelected: {
    backgroundColor: theme.common.white,
    borderColor: theme.common.white,
  },
  // Single-select radio (circle)
  singleRadio: {
    width: 24,
    height: 24,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: theme.sectionC.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.sm,
    backgroundColor: theme.common.white,
  },
  singleRadioSelected: {
    backgroundColor: theme.common.white,
    borderColor: theme.common.white,
  },
  checkmarkText: {
    fontSize: 15,
    fontWeight: 800,
    color: brandColors.primary,
  },
  // Text input
  textInputWrapper: {
    marginBottom: theme.spacing.sm,
  },
  textInput: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 3,
    borderColor: brandColors.border,
    backgroundColor: brandColors.white,
    fontSize: theme.typography.fontSizeMD,
    fontWeight: theme.typography.fontWeightMedium,
    color: brandColors.text,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  // Grid select styles
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -theme.spacing.xs,
  },
  gridOptionWrapper: {
    width: '50%',
    paddingHorizontal: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  gridOption: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: brandColors.border,
    backgroundColor: brandColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  gridOptionSelected: {
    borderColor: brandColors.primary,
    backgroundColor: brandColors.primary,
    shadowColor: brandColors.borderDark,
  },
  gridOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  gridOptionEmoji: {
    fontSize: 28,
  },
  gridOptionLabel: {
    fontSize: theme.typography.fontSizeMD,
    fontWeight: theme.typography.fontWeightSemibold,
    color: brandColors.text,
    textAlign: 'center',
  },
  gridOptionLabelSelected: {
    color: theme.common.white,
    fontWeight: theme.typography.fontWeightBold,
  },
});
