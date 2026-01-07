import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { theme } from '../../../constants/theme';

export const H1NotificationPermission: React.FC = () => {
  const { updateData, nextPhase } = useOnboarding();
  const [permissionStatus, setPermissionStatus] = useState<'undetermined' | 'granted' | 'denied'>('undetermined');

  useEffect(() => {
    // Check current permission status
    checkPermissionStatus();
  }, []);

  const checkPermissionStatus = async () => {
    if (Platform.OS === 'android') {
      // Android always has notifications enabled by default
      setPermissionStatus('granted');
      return;
    }

    const { status } = await Notifications.getPermissionsAsync();
    setPermissionStatus(status === 'granted' ? 'granted' : 'undetermined');
  };

  const requestPermission = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      const granted = status === 'granted';

      await updateData({ notificationsEnabled: granted });
      setPermissionStatus(granted ? 'granted' : 'denied');

      // Always proceed regardless of permission result
      nextPhase();
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      nextPhase();
    }
  };

  const benefits = [
    {
      icon: 'alarm' as const,
      title: 'Daily Check-ins',
      description: 'Gentle reminders to log your progress',
    },
    {
      icon: 'flash' as const,
      title: 'Craving Support',
      description: 'Instant help when cravings hit hard',
    },
    {
      icon: 'trophy' as const,
      title: 'Milestone Celebrations',
      description: 'Celebrate every victory with you',
    },
    {
      icon: 'heart' as const,
      title: 'Health Updates',
      description: 'Watch your body heal in real-time',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Icon */}
      <Animated.View
        entering={FadeIn.delay(200).duration(500)}
        style={styles.iconContainer}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="notifications" size={48} color="#10B981" />
        </View>
      </Animated.View>

      {/* Header */}
      <Animated.View
        entering={FadeIn.delay(300).duration(500)}
        style={styles.header}
      >
        <Text style={styles.title}>Stay on track</Text>
        <Text style={styles.subtitle}>
          The first 72 hours are critical. Notifications help you stay strong when it matters most.
        </Text>
      </Animated.View>

      {/* Benefits */}
      <View style={styles.benefitsList}>
        {benefits.map((benefit, index) => (
          <Animated.View
            key={benefit.title}
            entering={FadeInUp.delay(500 + index * 100).duration(400)}
            style={styles.benefitItem}
          >
            <View style={styles.benefitIcon}>
              <Ionicons name={benefit.icon} size={20} color="#10B981" />
            </View>
            <View style={styles.benefitContent}>
              <Text style={styles.benefitTitle}>{benefit.title}</Text>
              <Text style={styles.benefitDescription}>{benefit.description}</Text>
            </View>
          </Animated.View>
        ))}
      </View>

      {/* Skip Option */}
      <Animated.Text
        entering={FadeIn.delay(1000).duration(400)}
        style={styles.skipText}
        onPress={() => {
          updateData({ notificationsEnabled: false });
          nextPhase();
        }}
      >
        Skip for now
      </Animated.Text>

      {/* Enable Button */}
      <Animated.View
        entering={FadeIn.delay(800).duration(400)}
        style={styles.buttonContainer}
      >
        <Animated.Text
          style={styles.enableButton}
          onPress={requestPermission}
        >
          Enable Notifications
        </Animated.Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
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
  benefitsList: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  benefitItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: theme.sectionC.text,
    marginBottom: 2,
  },
  benefitDescription: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.sectionC.textSecondary,
  },
  skipText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    color: theme.sectionC.textSecondary,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginBottom: theme.spacing.lg,
  },
  buttonContainer: {
    alignItems: 'center',
  },
  enableButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: 12,
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#FFFFFF',
    overflow: 'hidden',
  },
});
