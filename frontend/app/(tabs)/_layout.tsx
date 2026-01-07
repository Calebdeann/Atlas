import React, { useState, useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform, View, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';

import { theme, brandColors } from '@/constants/theme';
import { PanicPanel } from '@/components/PanicPanel';
import { useAppSuperwall } from '@/lib/subscription/useSuperwall';
import { usePaywallPresentation } from '@/lib/subscription/usePaywallPresentation';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}) {
  return <Ionicons size={24} style={{ marginBottom: -3 }} {...props} />;
}

function PanicButton({ onPress }: { onPress: () => void }) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onPress();
  };

  return (
    <TouchableOpacity style={styles.panicButton} onPress={handlePress} activeOpacity={0.8}>
      <Ionicons name="flash" size={28} color="#FFFFFF" />
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  const [panicVisible, setPanicVisible] = useState(false);
  const { isLoading } = useAppSuperwall();
  const { presentPaywall } = usePaywallPresentation();
  const hasCheckedSubscription = useRef(false);

  // Present paywall for expired subscriptions
  // Configure in Superwall Dashboard: set placement to "Show to users without active subscription"
  // Superwall will handle the subscription check - feature() callback is called if subscribed
  useEffect(() => {
    if (isLoading || hasCheckedSubscription.current) return;
    hasCheckedSubscription.current = true;

    // Let Superwall decide based on Dashboard rules
    // If user has subscription, feature() is called (no-op here)
    // If user doesn't have subscription, paywall shows
    presentPaywall({ onSuccess: () => {} });
  }, [isLoading, presentPaywall]);

  return (
    <>
      <Tabs
        screenListeners={{
          tabPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setPanicVisible(false);
          },
        }}
        screenOptions={{
          tabBarActiveTintColor: brandColors.primary,
          tabBarInactiveTintColor: '#9CA3AF',
          tabBarStyle: {
            backgroundColor: brandColors.white,
            borderTopWidth: 2,
            borderTopColor: brandColors.border,
            height: Platform.OS === 'ios' ? 88 : 64,
            paddingTop: 8,
            paddingHorizontal: 12,
            paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontFamily: theme.typography.fontFamilyMedium,
            marginTop: 4,
          },
          headerShown: false,
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
          }}
        />
        <Tabs.Screen
          name="recovery"
          options={{
            title: 'Recovery',
            tabBarIcon: ({ color }) => <TabBarIcon name="heart" color={color} />,
          }}
        />
        <Tabs.Screen
          name="panic"
          options={{
            title: '',
            tabBarIcon: () => <View style={{ width: 60 }} />,
            tabBarButton: () => <View style={{ width: 60 }} />,
          }}
        />
        <Tabs.Screen
          name="community"
          options={{
            title: 'Community',
            tabBarIcon: ({ color }) => <TabBarIcon name="chatbubbles" color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => <TabBarIcon name="person" color={color} />,
          }}
        />
      </Tabs>

      <View style={styles.panicButtonContainer}>
        <PanicButton onPress={() => setPanicVisible(!panicVisible)} />
      </View>

      <PanicPanel visible={panicVisible} onClose={() => setPanicVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  panicButtonContainer: {
    position: 'absolute',
    bottom: 38,
    left: '50%',
    marginLeft: -32,
    zIndex: 100,
  },
  panicButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: brandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0A0C0F',
    shadowColor: '#0A0C0F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
});
