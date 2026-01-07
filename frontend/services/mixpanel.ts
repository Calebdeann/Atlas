import { Mixpanel } from 'mixpanel-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MIXPANEL_TOKEN = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN || '';
const DEVICE_ID_KEY = '@smokeless/device_id';

/**
 * Mixpanel Service
 * Handles product analytics, user behavior tracking, and funnel analysis
 */
class MixpanelService {
  private mixpanel: Mixpanel | null = null;
  private isInitialized = false;
  private deviceId: string | null = null;

  /**
   * Generate or retrieve persistent device ID for anonymous tracking
   */
  private async getOrCreateDeviceId(): Promise<string> {
    try {
      let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
      if (!deviceId) {
        deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
      }
      this.deviceId = deviceId;
      return deviceId;
    } catch (error) {
      console.error('[Mixpanel] Error getting device ID:', error);
      // Fallback to ephemeral ID
      this.deviceId = `temp_${Date.now()}`;
      return this.deviceId;
    }
  }

  /**
   * Initialize Mixpanel SDK
   * Should be called once at app startup
   */
  async initialize(): Promise<void> {
    if (__DEV__) {
      console.log('[Mixpanel] Skipping initialization in development mode');
      return;
    }

    if (this.isInitialized) {
      console.warn('[Mixpanel] Already initialized');
      return;
    }

    if (!MIXPANEL_TOKEN) {
      console.warn('[Mixpanel] No token configured, skipping initialization');
      return;
    }

    try {
      // Initialize with automatic events disabled
      this.mixpanel = new Mixpanel(MIXPANEL_TOKEN, false);
      await this.mixpanel.init();

      // Get device ID for anonymous identification
      const deviceId = await this.getOrCreateDeviceId();

      // Identify with device ID initially (anonymous user)
      this.mixpanel.identify(deviceId);

      this.isInitialized = true;
      console.log('[Mixpanel] Initialized with device ID:', deviceId);
    } catch (error) {
      console.error('[Mixpanel] Initialization failed:', error);
    }
  }

  /**
   * Identify authenticated user and link to anonymous device ID
   * Call after successful login/signup
   */
  identify(userId: string): void {
    if (!this.isInitialized || !this.mixpanel) {
      console.warn('[Mixpanel] Not initialized, cannot identify');
      return;
    }

    try {
      // Create alias to link device ID to user ID (for attribution)
      if (this.deviceId) {
        this.mixpanel.alias(userId, this.deviceId);
        console.log('[Mixpanel] Aliased device to user:', this.deviceId, '->', userId);
      }

      // Identify as the authenticated user going forward
      this.mixpanel.identify(userId);
      console.log('[Mixpanel] Identified user:', userId);
    } catch (error) {
      console.error('[Mixpanel] Error identifying user:', error);
    }
  }

  /**
   * Track an event with optional properties
   */
  track(eventName: string, properties?: Record<string, any>): void {
    if (!this.isInitialized || !this.mixpanel) {
      console.warn('[Mixpanel] Not initialized, cannot track:', eventName);
      return;
    }

    try {
      this.mixpanel.track(eventName, properties);
      console.log('[Mixpanel] Tracked:', eventName, properties || '');
    } catch (error) {
      console.error('[Mixpanel] Error tracking event:', error);
    }
  }

  /**
   * Set super properties that attach to all future events
   */
  setSuperProperties(properties: Record<string, any>): void {
    if (!this.isInitialized || !this.mixpanel) {
      console.warn('[Mixpanel] Not initialized, cannot set super properties');
      return;
    }

    try {
      this.mixpanel.registerSuperProperties(properties);
      console.log('[Mixpanel] Super properties set:', properties);
    } catch (error) {
      console.error('[Mixpanel] Error setting super properties:', error);
    }
  }

  /**
   * Set user profile properties
   */
  setUserProperties(properties: Record<string, any>): void {
    if (!this.isInitialized || !this.mixpanel) {
      console.warn('[Mixpanel] Not initialized, cannot set user properties');
      return;
    }

    try {
      this.mixpanel.getPeople().set(properties);
      console.log('[Mixpanel] User properties set:', properties);
    } catch (error) {
      console.error('[Mixpanel] Error setting user properties:', error);
    }
  }

  /**
   * Increment a numeric user property
   */
  incrementUserProperty(property: string, by: number = 1): void {
    if (!this.isInitialized || !this.mixpanel) {
      return;
    }

    try {
      this.mixpanel.getPeople().increment(property, by);
    } catch (error) {
      console.error('[Mixpanel] Error incrementing property:', error);
    }
  }

  /**
   * Reset on logout - clears super properties and generates new anonymous ID
   */
  async reset(): Promise<void> {
    if (!this.isInitialized || !this.mixpanel) {
      return;
    }

    try {
      this.mixpanel.reset();
      // Generate new device ID for fresh anonymous session
      const newDeviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
      await AsyncStorage.setItem(DEVICE_ID_KEY, newDeviceId);
      this.deviceId = newDeviceId;
      this.mixpanel.identify(newDeviceId);
      console.log('[Mixpanel] Reset complete, new device ID:', newDeviceId);
    } catch (error) {
      console.error('[Mixpanel] Error resetting:', error);
    }
  }

  /**
   * Force flush queued events
   */
  flush(): void {
    if (!this.isInitialized || !this.mixpanel) {
      return;
    }

    try {
      this.mixpanel.flush();
    } catch (error) {
      console.error('[Mixpanel] Error flushing:', error);
    }
  }

  // ===== Pre-defined Events for Smokeless App =====

  /**
   * Track onboarding started
   */
  trackOnboardingStarted(): void {
    this.track('onboarding_started');
  }

  /**
   * Track individual onboarding phase completion (for detailed funnel analysis)
   * This enables analyzing drop-off at each specific step, not just section level
   */
  trackOnboardingPhaseCompleted(
    phaseId: string,
    properties: {
      section: string;
      stepNumber: number;
      phaseName: string;
      sectionName: string;
    }
  ): void {
    this.track('onboarding_phase_completed', {
      phase_id: phaseId,
      section: properties.section,
      section_name: properties.sectionName,
      step_number: properties.stepNumber,
      phase_name: properties.phaseName,
    });
  }

  /**
   * Track onboarding completed
   */
  trackOnboardingCompleted(daysToComplete?: number): void {
    this.track('onboarding_completed', {
      days_to_complete: daysToComplete,
    });
  }

  /**
   * Track signup
   */
  trackSignup(method: 'email' | 'apple' | 'google'): void {
    this.track('signup_completed', { method });
  }

  /**
   * Track login
   */
  trackLogin(method: 'email' | 'apple' | 'google'): void {
    this.track('login', { method });
  }

  /**
   * Track quit date set
   */
  trackQuitDateSet(quitDate: string): void {
    this.track('quit_date_set', { quit_date: quitDate });
    this.setUserProperties({ quit_date: quitDate });
  }

  /**
   * Track subscription purchase
   */
  trackPurchase(price: number, currency: string, planType: 'monthly' | 'yearly'): void {
    this.track('subscription_purchased', {
      price,
      currency,
      plan_type: planType,
    });
    this.setUserProperties({
      subscription_type: planType,
      subscription_price: price,
    });
    this.setSuperProperties({ subscription_status: 'active' });
  }

  /**
   * Track paywall viewed
   */
  trackPaywallViewed(placement: string): void {
    this.track('paywall_viewed', { placement });
  }

  /**
   * Track paywall declined
   */
  trackPaywallDeclined(placement: string): void {
    this.track('paywall_declined', { placement });
  }

  /**
   * Track daily check-in completed
   */
  trackCheckInCompleted(mood: number, cravings: number, dayNumber: number): void {
    this.track('check_in_completed', {
      mood,
      cravings,
      day_number: dayNumber,
    });
    this.incrementUserProperty('total_check_ins');
  }

  /**
   * Track lesson completed
   */
  trackLessonCompleted(moduleId: string, lessonId: string, dayNumber: number): void {
    this.track('lesson_completed', {
      module_id: moduleId,
      lesson_id: lessonId,
      day_number: dayNumber,
    });
    this.incrementUserProperty('lessons_completed');
  }

  /**
   * Track panic button pressed
   */
  trackPanicButtonPressed(triggerType?: string): void {
    this.track('panic_button_pressed', {
      trigger_type: triggerType,
    });
    this.incrementUserProperty('panic_button_uses');
  }

  /**
   * Track therapist session
   */
  trackTherapistSession(messageCount: number): void {
    this.track('therapist_session', {
      message_count: messageCount,
    });
    this.incrementUserProperty('therapist_sessions');
  }

  /**
   * Track community post created
   */
  trackPostCreated(): void {
    this.track('community_post_created');
    this.incrementUserProperty('posts_created');
  }

  /**
   * Track progress shared
   */
  trackProgressShared(platform: string, dayNumber: number): void {
    this.track('progress_shared', {
      platform,
      day_number: dayNumber,
    });
  }

  /**
   * Track relapse reported
   */
  trackRelapseReported(dayNumber: number): void {
    this.track('relapse_reported', { day_number: dayNumber });
  }

  /**
   * Check if SDK is initialized
   */
  getIsInitialized(): boolean {
    return this.isInitialized;
  }
}

// Export singleton instance
export const mixpanelService = new MixpanelService();
