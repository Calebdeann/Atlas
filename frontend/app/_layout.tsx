import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import { useColorScheme } from '@/components/useColorScheme';
import { OnboardingProvider, useOnboarding } from '@/contexts/OnboardingContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { OnboardingContainer } from '@/components/onboarding/OnboardingContainer';
import { queryClient, asyncStoragePersister } from '@/lib/queryClient';
import { appsFlyerService } from '@/services/appsflyer';
import { mixpanelService } from '@/services/mixpanel';
import { tiktokService } from '@/services/tiktok';
import { SuperwallProvider, SuperwallLoading, SuperwallLoaded } from 'expo-superwall';
import { ActivityIndicator, View, Alert, Linking, Platform } from 'react-native';
import { SuperwallIntegration } from '@/components/SuperwallIntegration';
import { theme, fontAssets } from '@/constants/theme';
import Constants from 'expo-constants';

// Force update config
const MINIMUM_REQUIRED_VERSION = '2.0.7';
const APP_STORE_URL = 'https://apps.apple.com/app/id6738970907'; // Update with your actual App Store ID

// Configure Google Sign In
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
});

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
    ...fontAssets,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  // Initialize analytics SDKs on app startup
  useEffect(() => {
    appsFlyerService.initialize().catch((error) => {
      console.error('[App] Failed to initialize AppsFlyer:', error);
    });
    mixpanelService.initialize().catch((error) => {
      console.error('[App] Failed to initialize Mixpanel:', error);
    });
    tiktokService.initialize().catch((error) => {
      console.error('[App] Failed to initialize TikTok:', error);
    });
  }, []);

  // Check for OTA updates on app startup
  useEffect(() => {
    async function checkForUpdates() {
      if (__DEV__) return; // Skip in development

      try {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          console.log('[Updates] New update available, downloading...');
          await Updates.fetchUpdateAsync();
          console.log('[Updates] Update downloaded, prompting user to restart');

          Alert.alert(
            'Update Available',
            'A new version of the app is available. The app needs to restart to apply the update.',
            [
              {
                text: 'Restart',
                onPress: async () => {
                  await Updates.reloadAsync();
                },
              },
            ],
            { cancelable: false }
          );
        }
      } catch (error) {
        console.log('[Updates] Error checking for updates:', error);
      }
    }

    checkForUpdates();
  }, []);

  // Check if native app version requires update from App Store
  useEffect(() => {
    if (__DEV__) return;

    const currentVersion = Constants.expoConfig?.version || '0.0.0';
    const currentParts = currentVersion.split('.').map(Number);
    const requiredParts = MINIMUM_REQUIRED_VERSION.split('.').map(Number);

    let needsUpdate = false;
    for (let i = 0; i < Math.max(currentParts.length, requiredParts.length); i++) {
      const current = currentParts[i] || 0;
      const required = requiredParts[i] || 0;
      if (current < required) {
        needsUpdate = true;
        break;
      }
      if (current > required) break;
    }

    if (needsUpdate) {
      Alert.alert(
        'Update Required',
        'A new version of Smokeless is available. Please update to continue your smoke-free journey.',
        [
          {
            text: 'Update Now',
            onPress: () => {
              if (Platform.OS === 'ios') {
                Linking.openURL(APP_STORE_URL);
              }
            },
          },
        ],
        { cancelable: false }
      );
    }
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <SuperwallProvider
      apiKeys={{ ios: process.env.EXPO_PUBLIC_SUPERWALL_API_KEY! }}
      onConfigurationError={(error) => {
        console.error('[Superwall] Configuration error:', error);
      }}
    >
      <SuperwallLoading>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.sectionA.background }}>
          <ActivityIndicator size="large" color={theme.sectionA.iconColor} />
        </View>
      </SuperwallLoading>
      <SuperwallLoaded>
        <KeyboardProvider>
          <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{ persister: asyncStoragePersister }}
          >
            <AuthProvider>
              <SuperwallIntegration />
              <OnboardingProvider>
                <RootLayoutNav />
              </OnboardingProvider>
            </AuthProvider>
          </PersistQueryClientProvider>
        </KeyboardProvider>
      </SuperwallLoaded>
    </SuperwallProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isOnboardingComplete, isLoading: onboardingLoading } = useOnboarding();
  const { user, loading: authLoading } = useAuth();

  // Show loading state while checking auth and onboarding status
  if (authLoading || onboardingLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.sectionA.background }}>
        <ActivityIndicator size="large" color={theme.sectionA.iconColor} />
      </View>
    );
  }

  // Show onboarding if not complete
  if (!isOnboardingComplete) {
    return <OnboardingContainer />;
  }

  // Show main app after onboarding is complete
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="lesson" options={{ headerShown: false }} />
        <Stack.Screen name="therapist" options={{ headerShown: false }} />
        <Stack.Screen
          name="post"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="compose"
          options={{
            headerShown: false,
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="user"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="relapse"
          options={{
            headerShown: false,
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
