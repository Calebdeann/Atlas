import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PhaseTemplate } from '../PhaseTemplate';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

export const H2EmailCollection: React.FC = () => {
  const { onboardingData, updateData, nextPhase } = useOnboarding();
  const [email, setEmail] = useState(onboardingData.email || '');
  const [isValid, setIsValid] = useState(false);

  const handleContinue = async () => {
    if (email && isValid) {
      await updateData({ email });
    }
    nextPhase();
  };

  const validateEmail = (text: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(text);
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    setIsValid(validateEmail(text));
  };

  const benefits = [
    'Progress reports & milestones',
    'Tips from successful quitters',
    'Special offers & updates',
  ];

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      hideButton={true}
      topPadding={20}
    >
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Icon */}
        <Animated.View
          entering={FadeIn.delay(200).duration(500)}
          style={styles.iconContainer}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="mail" size={40} color="#3B82F6" />
          </View>
        </Animated.View>

        {/* Header */}
        <Animated.View
          entering={FadeIn.delay(300).duration(500)}
          style={styles.header}
        >
          <Text style={styles.title}>Stay connected</Text>
          <Text style={styles.subtitle}>
            Get encouragement and updates delivered to your inbox.
          </Text>
        </Animated.View>

        {/* Email Input */}
        <Animated.View
          entering={FadeInUp.delay(500).duration(500)}
          style={styles.inputContainer}
        >
          <TextInput
            style={[
              styles.input,
              email && (isValid ? styles.inputValid : styles.inputInvalid),
            ]}
            placeholder="your@email.com"
            placeholderTextColor={theme.sectionC.textSecondary}
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />
          {email && isValid && (
            <View style={styles.validIcon}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            </View>
          )}
        </Animated.View>

        {/* Benefits */}
        <Animated.View
          entering={FadeIn.delay(700).duration(500)}
          style={styles.benefitsContainer}
        >
          <Text style={styles.benefitsTitle}>You'll receive:</Text>
          {benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitItem}>
              <Ionicons name="checkmark" size={16} color="#10B981" />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Privacy Note */}
        <Animated.View
          entering={FadeIn.delay(900).duration(400)}
          style={styles.privacyContainer}
        >
          <Ionicons name="lock-closed" size={14} color={theme.sectionC.textSecondary} />
          <Text style={styles.privacyText}>
            We respect your privacy. Unsubscribe anytime.
          </Text>
        </Animated.View>

        {/* Continue Button */}
        <Animated.View
          entering={FadeIn.delay(800).duration(400)}
          style={styles.buttonContainer}
        >
          <TouchableOpacity
            style={[styles.continueButton, !isValid && styles.continueButtonDisabled]}
            onPress={handleContinue}
            disabled={!isValid}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Skip Option */}
        <Animated.Text
          entering={FadeIn.delay(1000).duration(400)}
          style={styles.skipText}
          onPress={nextPhase}
        >
          Skip for now
        </Animated.Text>
      </KeyboardAvoidingView>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  inputContainer: {
    marginBottom: theme.spacing.xl,
    position: 'relative',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    fontSize: 17,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.text,
  },
  inputValid: {
    borderColor: '#10B981',
  },
  inputInvalid: {
    borderColor: '#EF4444',
  },
  validIcon: {
    position: 'absolute',
    right: theme.spacing.md,
    top: '50%',
    transform: [{ translateY: -12 }],
  },
  benefitsContainer: {
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
    borderRadius: 12,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  benefitsTitle: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  benefitText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.text,
  },
  privacyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.lg,
  },
  privacyText: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
  },
  buttonContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  continueButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: theme.spacing['2xl'],
    paddingVertical: theme.spacing.md,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#FFFFFF',
  },
  skipText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    color: theme.sectionC.textSecondary,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
