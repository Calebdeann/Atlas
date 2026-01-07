import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../../constants/theme';
import { useOnboarding } from '../../../contexts/OnboardingContext';
import { usePaywallPresentation, useSuperwallIdentity } from '@/lib/subscription';
import { checkInfluencerMode } from '@/utils/influencerUtils';
import { getDeviceId } from '@/lib/api';

export const F5Paywall: React.FC = () => {
  const { setButtonText, nextPhase } = useOnboarding();
  const { presentPaywall, placement } = usePaywallPresentation();
  const { identify, isConfigured } = useSuperwallIdentity();
  const hasPresented = useRef(false);

  useEffect(() => {
    const checkAndPresentPaywall = async () => {
      console.log('[F5-Paywall] Component mounted, target placement:', placement);
      setButtonText('Start My Journey');

      // Check for influencer mode first
      const isInfluencer = await checkInfluencerMode();

      if (isInfluencer) {
        console.log('[F5-Paywall] Influencer mode active, skipping paywall');
        // Skip paywall and proceed to next phase
        setTimeout(() => {
          nextPhase();
        }, 500);
        return;
      }

      // Trigger the paywall on mount with age-based placement (only once)
      if (!hasPresented.current) {
        hasPresented.current = true;

        // Identify user with deviceId BEFORE presenting paywall
        // This ensures purchases are linked to deviceId for webhook attribution
        if (isConfigured) {
          try {
            const deviceId = await getDeviceId();
            console.log('[F5-Paywall] Identifying Superwall with deviceId:', deviceId);
            await identify(deviceId);
          } catch (error) {
            console.warn('[F5-Paywall] Failed to identify with deviceId:', error);
          }
        }

        presentPaywall();
      }
    };

    checkAndPresentPaywall();
  }, [setButtonText, presentPaywall, placement, nextPhase, identify, isConfigured]);

  return (
    <LinearGradient
      colors={theme.sectionD.backgroundGradient}
      style={styles.container}
    >
      <View style={styles.content}>
        <ActivityIndicator size="large" color={theme.sectionD.text} />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
