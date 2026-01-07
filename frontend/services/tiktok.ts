import TikTokBusiness from 'react-native-tiktok-business';

/**
 * TikTok Events SDK Service
 *
 * Required for TikTok SAN (Self-Attributing Network) attribution.
 * TikTok discontinued legacy MMP integration on March 31, 2025.
 *
 * This runs alongside AppsFlyer:
 * - AppsFlyer handles: Meta/Facebook attribution, cross-channel reporting, SKAdNetwork
 * - TikTok SDK handles: TikTok-specific attribution via SAN
 *
 * Note: SKAdNetwork support is disabled in TikTok SDK since AppsFlyer manages SKAN.
 */

interface TikTokEventData {
  key: string;
  value: string | number;
}

class TikTokService {
  private isInitialized = false;

  /**
   * Initialize TikTok SDK
   * Should be called once at app startup, after ATT permission is handled
   */
  async initialize(): Promise<void> {
    if (__DEV__) {
      console.log('[TikTok] Skipping initialization in development mode');
      return;
    }

    if (this.isInitialized) {
      console.warn('[TikTok] Already initialized');
      return;
    }

    try {
      // TikTok SDK is auto-initialized via the Expo plugin config
      // We just need to verify it's ready and enable tracking
      this.isInitialized = true;
      console.log('[TikTok] SDK initialized successfully');
    } catch (error) {
      console.error('[TikTok] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Identify user for cross-device tracking
   * Call after user authentication
   * API: identify(externalID, externalUserName?, phoneNumber?, email?)
   */
  identify(userId: string, email?: string, phone?: string): void {
    if (!this.isInitialized && !__DEV__) {
      console.warn('[TikTok] SDK not initialized, cannot identify user');
      return;
    }

    try {
      TikTokBusiness.identify(userId, undefined, phone, email);
      console.log('[TikTok] User identified:', userId);
    } catch (error) {
      console.error('[TikTok] Error identifying user:', error);
    }
  }

  /**
   * Convert params object to TikTok's expected array format
   */
  private toEventData(params?: Record<string, string | number>): TikTokEventData[] | undefined {
    if (!params) return undefined;
    return Object.entries(params).map(([key, value]) => ({ key, value }));
  }

  /**
   * Log custom event to TikTok
   * API: trackEvent(eventName, eventId?, eventData?)
   */
  logEvent(eventName: string, eventParams?: Record<string, string | number>): void {
    if (!this.isInitialized && !__DEV__) {
      console.warn('[TikTok] SDK not initialized, cannot log event');
      return;
    }

    try {
      const eventData = this.toEventData(eventParams);
      TikTokBusiness.trackEvent(eventName, undefined, eventData);
      console.log(`[TikTok] Event logged: ${eventName}`, eventParams);
    } catch (error) {
      console.error(`[TikTok] Error logging event ${eventName}:`, error);
    }
  }

  // ===== TikTok Standard Events for Smokeless App =====

  /**
   * Track user registration/sign up
   * TikTok Standard Event: CompleteRegistration
   */
  trackSignUp(method: 'email' | 'apple' | 'google'): void {
    this.logEvent('CompleteRegistration', {
      registration_method: method,
    });
  }

  /**
   * Track subscription purchase
   * TikTok Standard Event: Subscribe
   */
  trackSubscription(revenue: number, currency: string, plan: 'monthly' | 'yearly'): void {
    this.logEvent('Subscribe', {
      value: revenue,
      currency: currency,
      content_id: plan,
      content_type: 'subscription',
    });
  }

  /**
   * Track purchase (for revenue attribution)
   * TikTok Standard Event: Purchase
   */
  trackPurchase(revenue: number, currency: string, productId: string): void {
    this.logEvent('Purchase', {
      value: revenue,
      currency: currency,
      content_id: productId,
      content_type: 'subscription',
    });
  }

  /**
   * Track onboarding completion
   * TikTok Standard Event: CompleteTutorial
   */
  trackOnboardingComplete(): void {
    this.logEvent('CompleteTutorial', {
      success: 1,
    });
  }

  /**
   * Track quit date set (core conversion event)
   * Custom event for Smokeless
   */
  trackQuitDateSet(quitDate: string): void {
    this.logEvent('QuitDateSet', {
      quit_date: quitDate,
    });
  }

  /**
   * Track paywall view
   * TikTok Standard Event: ViewContent
   */
  trackPaywallView(source: string): void {
    this.logEvent('ViewContent', {
      content_type: 'paywall',
      content_id: source,
    });
  }

  /**
   * Track checkout initiated
   * TikTok Standard Event: InitiateCheckout
   */
  trackCheckoutInitiated(plan: string, price: number, currency: string): void {
    this.logEvent('InitiateCheckout', {
      value: price,
      currency: currency,
      content_id: plan,
      content_type: 'subscription',
    });
  }

  /**
   * Track add to cart (for subscription consideration)
   * TikTok Standard Event: AddToCart
   */
  trackAddToCart(plan: string, price: number, currency: string): void {
    this.logEvent('AddToCart', {
      value: price,
      currency: currency,
      content_id: plan,
      content_type: 'subscription',
    });
  }

  /**
   * Track daily check-in (engagement event)
   */
  trackDailyCheckIn(daysSinceFree: number): void {
    this.logEvent('DailyCheckIn', {
      days_smoke_free: daysSinceFree,
    });
  }

  /**
   * Track milestone reached
   * TikTok Standard Event: AchieveLevel
   */
  trackMilestone(milestone: string, daysSinceFree: number): void {
    this.logEvent('AchieveLevel', {
      level: milestone,
      days_smoke_free: daysSinceFree,
    });
  }

  /**
   * Track user login
   * TikTok Standard Event: Login
   */
  trackLogin(method: 'email' | 'apple' | 'google'): void {
    this.logEvent('Login', {
      login_method: method,
    });
  }

  /**
   * Track trial start
   * TikTok Standard Event: StartTrial
   */
  trackStartTrial(plan: string, trialDays: number): void {
    this.logEvent('StartTrial', {
      content_id: plan,
      trial_days: trialDays,
    });
  }

  /**
   * Track progress share (viral event)
   * TikTok Standard Event: Share
   */
  trackProgressShare(daysSinceFree: number, platform: string): void {
    this.logEvent('Share', {
      content_type: 'progress',
      days_smoke_free: daysSinceFree,
      platform: platform,
    });
  }

  /**
   * Check if SDK is initialized
   */
  getIsInitialized(): boolean {
    return this.isInitialized;
  }
}

// Export singleton instance
export const tiktokService = new TikTokService();
