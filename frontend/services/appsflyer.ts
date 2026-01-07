import appsFlyer from 'react-native-appsflyer';
import * as TrackingTransparency from 'expo-tracking-transparency';
import { Platform } from 'react-native';

// AppsFlyer Configuration
const APPSFLYER_CONFIG = {
  devKey: 'MmSgxFR39yoemVGHD5groW',
  appId: 'id6753584138', // iOS App ID
  isDebug: __DEV__, // Enable debug mode in development
  onInstallConversionDataListener: true,
  onDeepLinkListener: true,
  timeToWaitForATTUserAuthorization: 10, // Wait 10 seconds for ATT response
  manualStart: true, // Manual start for iOS to wait for ATT
};

/**
 * AppsFlyer Service
 * Handles attribution tracking, in-app events, and deep linking
 */
class AppsFlyerService {
  private isInitialized = false;
  private attStatus: string | null = null;

  /**
   * Request App Tracking Transparency (ATT) permission on iOS
   * Must be called before initializing AppsFlyer
   */
  async requestATTPermission(): Promise<string> {
    if (Platform.OS !== 'ios') {
      return 'not_applicable';
    }

    try {
      const { status } = await TrackingTransparency.requestTrackingPermissionsAsync();
      this.attStatus = status;

      console.log('[AppsFlyer] ATT Status:', status);

      return status;
    } catch (error) {
      console.error('[AppsFlyer] Error requesting ATT permission:', error);
      return 'error';
    }
  }

  /**
   * Get current ATT tracking status without requesting
   */
  async getATTStatus(): Promise<string> {
    if (Platform.OS !== 'ios') {
      return 'not_applicable';
    }

    try {
      const { status } = await TrackingTransparency.getTrackingPermissionsAsync();
      this.attStatus = status;
      return status;
    } catch (error) {
      console.error('[AppsFlyer] Error getting ATT status:', error);
      return 'error';
    }
  }

  /**
   * Initialize AppsFlyer SDK
   * Should be called once at app startup, after requesting ATT
   */
  async initialize(): Promise<void> {
    if (__DEV__) {
      console.log('[AppsFlyer] Skipping initialization in development mode');
      return;
    }

    if (this.isInitialized) {
      console.warn('[AppsFlyer] Already initialized');
      return;
    }

    try {
      // Request ATT permission first (iOS only)
      if (Platform.OS === 'ios') {
        await this.requestATTPermission();
      }

      // Initialize SDK
      const result = await new Promise<any>((resolve, reject) => {
        appsFlyer.initSdk(
          APPSFLYER_CONFIG,
          (result) => {
            console.log('[AppsFlyer] Init success:', result);
            resolve(result);
          },
          (error) => {
            console.error('[AppsFlyer] Init error:', error);
            reject(error);
          }
        );
      });

      // Start SDK for iOS (required when using manualStart)
      if (Platform.OS === 'ios') {
        appsFlyer.startSdk();
        console.log('[AppsFlyer] iOS SDK started');
      }

      this.isInitialized = true;
      console.log('[AppsFlyer] Initialization complete');

      // Set up conversion data listener
      this.setupConversionDataListener();

      // Set up deep link listener
      this.setupDeepLinkListener();

    } catch (error) {
      console.error('[AppsFlyer] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Set up conversion data listener for attribution
   */
  private setupConversionDataListener(): void {
    appsFlyer.onInstallConversionData((data) => {
      console.log('[AppsFlyer] Conversion data:', data);

      if (data.status === 'success') {
        const conversionData = data.data;

        // Check if this is the first launch (organic or non-organic)
        if (conversionData.af_status === 'Non-organic') {
          const mediaSource = conversionData.media_source;
          const campaign = conversionData.campaign;

          console.log('[AppsFlyer] Non-organic install from:', mediaSource, campaign);

          // Handle non-organic attribution
          // You can store this data or trigger specific flows
        } else if (conversionData.af_status === 'Organic') {
          console.log('[AppsFlyer] Organic install');
        }
      }
    });
  }

  /**
   * Set up deep link listener for deferred deep linking
   */
  private setupDeepLinkListener(): void {
    appsFlyer.onDeepLink((deepLinkResult) => {
      console.log('[AppsFlyer] Deep link:', deepLinkResult);

      if (deepLinkResult.status === 'success' && deepLinkResult.deepLinkStatus === 'FOUND') {
        const deepLinkValue = deepLinkResult.data?.deep_link_value;
        const deepLinkSub1 = deepLinkResult.data?.deep_link_sub1;

        console.log('[AppsFlyer] Deep link value:', deepLinkValue);

        // Handle deep link navigation
        // Example: Navigate to specific screen based on deep_link_value
      } else {
        console.log('[AppsFlyer] Deep link not found or error');
      }
    });
  }

  /**
   * Set customer user ID for cross-device tracking
   * Should be called after user authentication
   */
  setCustomerUserId(userId: string): void {
    if (!this.isInitialized) {
      console.warn('[AppsFlyer] SDK not initialized, cannot set customer user ID');
      return;
    }

    try {
      appsFlyer.setCustomerUserId(userId, (result) => {
        console.log('[AppsFlyer] Customer user ID set:', userId);
      });
    } catch (error) {
      console.error('[AppsFlyer] Error setting customer user ID:', error);
    }
  }

  /**
   * Log in-app event
   * Use for tracking key user actions and conversions
   */
  logEvent(eventName: string, eventValues?: Record<string, any>): void {
    if (!this.isInitialized) {
      console.warn('[AppsFlyer] SDK not initialized, cannot log event');
      return;
    }

    try {
      // Set advertiser_tracking_enabled based on ATT status for Meta attribution
      const advertiserTrackingEnabled = this.attStatus === 'granted' ? 'true' : 'false';

      appsFlyer.logEvent(
        eventName,
        {
          ...eventValues,
          advertiser_tracking_enabled: advertiserTrackingEnabled,
        },
        (result) => {
          console.log(`[AppsFlyer] Event logged: ${eventName}`, result);
        },
        (error) => {
          console.error(`[AppsFlyer] Error logging event ${eventName}:`, error);
        }
      );
    } catch (error) {
      console.error(`[AppsFlyer] Exception logging event ${eventName}:`, error);
    }
  }

  // ===== Pre-defined Events for Smokeless App =====

  /**
   * Track user registration/sign up
   */
  trackSignUp(method: 'email' | 'apple' | 'google'): void {
    this.logEvent('af_complete_registration', {
      af_registration_method: method,
    });
  }

  /**
   * Track user login
   */
  trackLogin(method: 'email' | 'apple' | 'google'): void {
    this.logEvent('af_login', {
      af_login_method: method,
    });
  }

  /**
   * Track subscription purchase
   */
  trackSubscription(revenue: number, currency: string, plan: 'monthly' | 'yearly'): void {
    this.logEvent('af_subscribe', {
      af_revenue: revenue,
      af_currency: currency,
      af_subscription_plan: plan,
    });
  }

  /**
   * Track onboarding completion
   */
  trackOnboardingComplete(): void {
    this.logEvent('af_tutorial_completion', {
      af_success: true,
    });
  }

  /**
   * Track quit date set (core conversion event)
   */
  trackQuitDateSet(quitDate: string): void {
    this.logEvent('quit_date_set', {
      quit_date: quitDate,
      timestamp: Date.now(),
    });
  }

  /**
   * Track daily check-in
   */
  trackDailyCheckIn(daysSinceFree: number): void {
    this.logEvent('daily_check_in', {
      days_smoke_free: daysSinceFree,
    });
  }

  /**
   * Track panic flow usage (craving help)
   */
  trackPanicFlow(triggerType: string): void {
    this.logEvent('panic_flow_used', {
      trigger_type: triggerType,
    });
  }

  /**
   * Track meditation/relaxation session
   */
  trackMeditationSession(durationSeconds: number): void {
    this.logEvent('meditation_session', {
      duration: durationSeconds,
    });
  }

  /**
   * Track progress share (viral loop)
   */
  trackProgressShare(daysSinceFree: number, platform: string): void {
    this.logEvent('progress_shared', {
      days_smoke_free: daysSinceFree,
      platform: platform,
    });
  }

  /**
   * Track milestone reached
   */
  trackMilestone(milestone: string, daysSinceFree: number): void {
    this.logEvent('milestone_reached', {
      milestone: milestone,
      days_smoke_free: daysSinceFree,
    });
  }

  /**
   * Track chatbot interaction
   */
  trackChatbotUsage(messageCount: number): void {
    this.logEvent('chatbot_used', {
      message_count: messageCount,
    });
  }

  /**
   * Track paywall view
   */
  trackPaywallView(source: string): void {
    this.logEvent('paywall_viewed', {
      source: source,
    });
  }

  /**
   * Track purchase initiated (abandoned cart tracking)
   */
  trackPurchaseInitiated(plan: string, price: number): void {
    this.logEvent('af_initiated_checkout', {
      af_content_id: plan,
      af_price: price,
    });
  }

  /**
   * Get AppsFlyer ID for support/debugging
   */
  async getAppsFlyerId(): Promise<string> {
    try {
      const appsFlyerId = await new Promise<string>((resolve, reject) => {
        appsFlyer.getAppsFlyerUID((error, uid) => {
          if (error) {
            reject(error);
          } else {
            resolve(uid);
          }
        });
      });
      console.log('[AppsFlyer] AppsFlyer ID:', appsFlyerId);
      return appsFlyerId;
    } catch (error) {
      console.error('[AppsFlyer] Error getting AppsFlyer ID:', error);
      return '';
    }
  }

  /**
   * Sync AppsFlyer ID to backend for server-side attribution
   * Should be called after user authentication
   */
  async syncAppsFlyerIdToBackend(authToken: string): Promise<boolean> {
    try {
      const appsFlyerId = await this.getAppsFlyerId();
      if (!appsFlyerId) {
        console.warn('[AppsFlyer] No AppsFlyer ID to sync');
        return false;
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_BASE_URL}/user/appsflyer-id`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ appsFlyerId }),
        }
      );

      if (!response.ok) {
        console.error('[AppsFlyer] Failed to sync ID to backend:', response.status);
        return false;
      }

      console.log('[AppsFlyer] ID synced to backend successfully');
      return true;
    } catch (error) {
      console.error('[AppsFlyer] Error syncing ID to backend:', error);
      return false;
    }
  }

  /**
   * Check if SDK is initialized
   */
  getIsInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Get ATT status
   */
  getCurrentATTStatus(): string | null {
    return this.attStatus;
  }
}

// Export singleton instance
export const appsFlyerService = new AppsFlyerService();
