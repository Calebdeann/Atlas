/**
 * Unified Analytics Service
 *
 * Tracks events to multiple attribution platforms:
 * - AppsFlyer: Meta/Facebook ads, cross-channel reporting, SKAdNetwork
 * - TikTok: TikTok ads via SAN (Self-Attributing Network)
 * - Mixpanel: Product analytics (not for ads attribution)
 *
 * Use this service for key conversion events to ensure proper attribution
 * across all ad platforms.
 */

import { appsFlyerService } from './appsflyer';
import { tiktokService } from './tiktok';
import { mixpanelService } from './mixpanel';

class AnalyticsService {
  /**
   * Track user registration/sign up
   * Critical conversion event for all ad platforms
   */
  trackSignUp(method: 'email' | 'apple' | 'google'): void {
    appsFlyerService.trackSignUp(method);
    tiktokService.trackSignUp(method);
    mixpanelService.track('Sign Up', { method });
  }

  /**
   * Track user login
   */
  trackLogin(method: 'email' | 'apple' | 'google'): void {
    appsFlyerService.trackLogin(method);
    mixpanelService.track('Login', { method });
  }

  /**
   * Track subscription purchase
   * Critical revenue event for all ad platforms
   */
  trackSubscription(revenue: number, currency: string, plan: 'monthly' | 'yearly'): void {
    appsFlyerService.trackSubscription(revenue, currency, plan);
    tiktokService.trackSubscription(revenue, currency, plan);
    tiktokService.trackPurchase(revenue, currency, plan);
    mixpanelService.track('Subscription', { revenue, currency, plan });
  }

  /**
   * Track onboarding completion
   */
  trackOnboardingComplete(): void {
    appsFlyerService.trackOnboardingComplete();
    tiktokService.trackOnboardingComplete();
    mixpanelService.track('Onboarding Complete');
  }

  /**
   * Track quit date set (core conversion event)
   */
  trackQuitDateSet(quitDate: string): void {
    appsFlyerService.trackQuitDateSet(quitDate);
    tiktokService.trackQuitDateSet(quitDate);
    mixpanelService.track('Quit Date Set', { quitDate });
  }

  /**
   * Track paywall view
   */
  trackPaywallView(source: string): void {
    appsFlyerService.trackPaywallView(source);
    tiktokService.trackPaywallView(source);
    mixpanelService.track('Paywall Viewed', { source });
  }

  /**
   * Track purchase/checkout initiated
   */
  trackCheckoutInitiated(plan: string, price: number, currency: string = 'USD'): void {
    appsFlyerService.trackPurchaseInitiated(plan, price);
    tiktokService.trackCheckoutInitiated(plan, price, currency);
    mixpanelService.track('Checkout Initiated', { plan, price, currency });
  }

  /**
   * Track daily check-in
   */
  trackDailyCheckIn(daysSinceFree: number): void {
    appsFlyerService.trackDailyCheckIn(daysSinceFree);
    tiktokService.trackDailyCheckIn(daysSinceFree);
    mixpanelService.track('Daily Check In', { daysSinceFree });
  }

  /**
   * Track milestone reached
   */
  trackMilestone(milestone: string, daysSinceFree: number): void {
    appsFlyerService.trackMilestone(milestone, daysSinceFree);
    tiktokService.trackMilestone(milestone, daysSinceFree);
    mixpanelService.track('Milestone Reached', { milestone, daysSinceFree });
  }

  /**
   * Track progress share (viral event)
   */
  trackProgressShare(daysSinceFree: number, platform: string): void {
    appsFlyerService.trackProgressShare(daysSinceFree, platform);
    tiktokService.trackProgressShare(daysSinceFree, platform);
    mixpanelService.track('Progress Shared', { daysSinceFree, platform });
  }

  /**
   * Track panic flow usage
   */
  trackPanicFlow(triggerType: string): void {
    appsFlyerService.trackPanicFlow(triggerType);
    mixpanelService.track('Panic Flow Used', { triggerType });
  }

  /**
   * Track meditation session
   */
  trackMeditationSession(durationSeconds: number): void {
    appsFlyerService.trackMeditationSession(durationSeconds);
    mixpanelService.track('Meditation Session', { durationSeconds });
  }

  /**
   * Track chatbot usage
   */
  trackChatbotUsage(messageCount: number): void {
    appsFlyerService.trackChatbotUsage(messageCount);
    mixpanelService.track('Chatbot Used', { messageCount });
  }

  /**
   * Set user ID across all platforms
   * Call after authentication
   */
  setUserId(userId: string, email?: string): void {
    appsFlyerService.setCustomerUserId(userId);
    tiktokService.identify(userId, email);
    mixpanelService.identify(userId);
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();
