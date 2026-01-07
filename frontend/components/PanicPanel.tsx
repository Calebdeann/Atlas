import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Pressable, Text, Platform, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { theme, brandColors } from '@/constants/theme';
import { mixpanelService } from '@/services/mixpanel';

const PANEL_OFFSET = 24;
const FADE_DURATION = 150;

interface PanicPanelProps {
  visible: boolean;
  onClose: () => void;
  bottomOffset?: number;
}

export function PanicPanel({ visible, onClose, bottomOffset }: PanicPanelProps) {
  const router = useRouter();
  const offset = bottomOffset ?? (Platform.OS === 'ios' ? 88 : 64);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: FADE_DURATION,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, fadeAnim]);

  if (!visible) return null;

  return (
    <>
      <Animated.View
        style={[styles.overlay, { bottom: offset, opacity: fadeAnim }]}
        pointerEvents="auto"
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onClose();
          }}
        />
      </Animated.View>
      <Animated.View style={[styles.panelContent, { bottom: offset + PANEL_OFFSET, opacity: fadeAnim }]}>
        <Text style={styles.title}>Need Help?</Text>
        <Text style={styles.subtitle}>We're here for you during cravings</Text>

        <TouchableOpacity
          style={styles.option}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            mixpanelService.trackPanicButtonPressed('therapist');
            onClose();
            router.push('/therapist');
          }}
        >
          <Ionicons name="chatbubbles" size={24} color={brandColors.secondary} />
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>Talk to AI Therapist</Text>
            <Text style={styles.optionSubtitle}>Get instant support</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, styles.relapseOption]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            mixpanelService.trackPanicButtonPressed('relapse');
            onClose();
            router.push('/relapse');
          }}
        >
          <Ionicons name="close-circle-outline" size={24} color={brandColors.textSecondary} />
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>I Have Smoked</Text>
            <Text style={styles.optionSubtitle}>Log a relapse</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, styles.emergencyOption]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            mixpanelService.trackPanicButtonPressed('emergency');
            onClose();
            router.push('/therapist?panic=true');
          }}
        >
          <Ionicons name="flame" size={24} color={brandColors.white} />
          <View style={styles.optionText}>
            <Text style={[styles.optionTitle, { color: brandColors.white }]}>I'm About to Smoke</Text>
            <Text style={[styles.optionSubtitle, { color: 'rgba(255,255,255,0.8)' }]}>Emergency intervention</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 50,
  },
  panelContent: {
    position: 'absolute',
    left: 10,
    right: 10,
    backgroundColor: brandColors.white,
    borderRadius: 20,
    padding: 20,
    zIndex: 60,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: brandColors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: brandColors.white,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  emergencyOption: {
    backgroundColor: brandColors.primary,
    borderColor: brandColors.borderDark,
    marginBottom: 0,
    shadowColor: brandColors.borderDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  relapseOption: {
    backgroundColor: brandColors.background,
  },
  optionText: {
    marginLeft: 16,
  },
  optionTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.text,
  },
  optionSubtitle: {
    fontSize: 13,
    color: brandColors.textSecondary,
    marginTop: 2,
  },
});
