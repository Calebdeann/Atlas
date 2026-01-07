import { Config } from '../config';

/**
 * AppsFlyer S2S Event Types
 * https://support.appsflyer.com/hc/en-us/articles/207034486-Server-to-server-events-API-for-mobile-S2S-mobile
 */
export interface AppsFlyerS2SEvent {
  appsflyer_id: string;
  customer_user_id?: string;
  eventName: string;
  eventValue?: string; // JSON string of event values
  eventCurrency?: string;
  eventTime?: string; // ISO 8601 format
  ip?: string;
  app_version_name?: string;
  bundleIdentifier?: string;
}

/**
 * Superwall Webhook Event Structure
 * https://superwall.com/docs/dashboard/dashboard-integrations/integrations-webhooks
 */
export interface SuperwallWebhookEvent {
  id: string;
  name: 'initial_purchase' | 'renewal' | 'cancellation' | 'uncancellation' | 'expiration' | 'refund' | 'billing_issue' | 'non_renewing_purchase' | 'test';
  data: {
    id: string;
    name: string;
    cancelReason?: string;
    exchangeRate?: number;
    isSmallBusiness?: boolean;
    periodType: 'TRIAL' | 'INTRO' | 'NORMAL';
    countryCode?: string;
    price: number;
    proceeds: number;
    priceInPurchasedCurrency?: number;
    taxPercentage?: number;
    commissionPercentage?: number;
    takehomePercentage?: number;
    offerCode?: string;
    isFamilyShare?: boolean;
    expirationAt?: string;
    transactionId: string;
    originalTransactionId: string;
    originalAppUserId: string;
    store: 'APP_STORE' | 'PLAY_STORE' | 'STRIPE';
    purchasedAt: string;
    currencyCode: string;
    productId: string;
    environment: 'PRODUCTION' | 'SANDBOX';
    isTrialConversion?: boolean;
    newProductId?: string;
    bundleId: string;
    ts: number;
  };
}

/**
 * AppsFlyer S2S Service
 * Handles server-to-server event forwarding to AppsFlyer
 */
class AppsFlyerS2SService {
  private readonly baseUrl = 'https://api2.appsflyer.com/inappevent';
  private readonly devKey: string;
  private readonly appId: string;
  private readonly bundleId: string;

  constructor() {
    this.devKey = Config.appsflyer.devKey;
    this.appId = Config.appsflyer.appId;
    this.bundleId = Config.appsflyer.bundleId;
  }

  /**
   * Send event to AppsFlyer S2S API
   */
  async sendEvent(event: AppsFlyerS2SEvent): Promise<boolean> {
    if (!this.devKey) {
      console.warn('[AppsFlyer S2S] Dev key not configured, skipping event');
      return false;
    }

    if (!event.appsflyer_id) {
      console.warn('[AppsFlyer S2S] No AppsFlyer ID provided, skipping event');
      return false;
    }

    const url = `${this.baseUrl}/${this.bundleId}`;

    const payload = {
      appsflyer_id: event.appsflyer_id,
      customer_user_id: event.customer_user_id,
      eventName: event.eventName,
      eventValue: event.eventValue || '{}',
      eventCurrency: event.eventCurrency || 'USD',
      eventTime: event.eventTime || new Date().toISOString(),
      bundleIdentifier: this.bundleId,
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authentication': this.devKey,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[AppsFlyer S2S] Error:', response.status, errorText);
        return false;
      }

      console.log('[AppsFlyer S2S] Event sent successfully:', event.eventName);
      return true;
    } catch (error) {
      console.error('[AppsFlyer S2S] Request failed:', error);
      return false;
    }
  }

  /**
   * Map Superwall webhook event to AppsFlyer event and send
   */
  async handleSuperwallEvent(
    webhookEvent: SuperwallWebhookEvent,
    appsFlyerId: string,
    customerUserId?: string
  ): Promise<boolean> {
    const { name, data } = webhookEvent;

    // Skip sandbox events in production
    if (data.environment === 'SANDBOX' && Config.server.nodeEnv === 'production') {
      console.log('[AppsFlyer S2S] Skipping sandbox event in production');
      return false;
    }

    // Map Superwall event to AppsFlyer event
    const eventMapping = this.mapSuperwallToAppsFlyer(name, data);
    if (!eventMapping) {
      console.log('[AppsFlyer S2S] No mapping for event:', name);
      return false;
    }

    const event: AppsFlyerS2SEvent = {
      appsflyer_id: appsFlyerId,
      customer_user_id: customerUserId,
      eventName: eventMapping.eventName,
      eventValue: JSON.stringify(eventMapping.eventValue),
      eventCurrency: data.currencyCode,
      eventTime: data.purchasedAt || new Date().toISOString(),
    };

    return this.sendEvent(event);
  }

  /**
   * Map Superwall event to AppsFlyer event name and values
   */
  private mapSuperwallToAppsFlyer(
    eventName: string,
    data: SuperwallWebhookEvent['data']
  ): { eventName: string; eventValue: Record<string, any> } | null {
    const baseValue = {
      af_content_id: data.productId,
      af_currency: data.currencyCode,
      transaction_id: data.transactionId,
      original_transaction_id: data.originalTransactionId,
      store: data.store,
      country_code: data.countryCode,
    };

    switch (eventName) {
      // TRIAL START: initial_purchase with periodType TRIAL
      case 'initial_purchase':
        if (data.periodType === 'TRIAL') {
          return {
            eventName: 'af_start_trial',
            eventValue: {
              ...baseValue,
              af_price: data.price,
              af_revenue: 0, // Trials have no revenue
              trial_start: true,
            },
          };
        }
        // Regular initial purchase (no trial)
        return {
          eventName: 'af_subscribe',
          eventValue: {
            ...baseValue,
            af_revenue: data.proceeds,
            af_price: data.price,
            af_subscription_plan: this.getPlanType(data.productId),
          },
        };

      // TRIAL CONVERSION: renewal with isTrialConversion=true or periodType TRIAL/INTRO
      case 'renewal':
        if (data.isTrialConversion || data.periodType === 'TRIAL' || data.periodType === 'INTRO') {
          return {
            eventName: 'af_subscribe', // Trial converted to paid
            eventValue: {
              ...baseValue,
              af_revenue: data.proceeds,
              af_price: data.price,
              af_subscription_plan: this.getPlanType(data.productId),
              is_trial_conversion: true,
              converted_from: data.periodType,
            },
          };
        }
        // Regular renewal
        return {
          eventName: 'af_subscription_renewal',
          eventValue: {
            ...baseValue,
            af_revenue: data.proceeds,
            af_price: data.price,
            af_subscription_plan: this.getPlanType(data.productId),
          },
        };

      // CANCELLATION
      case 'cancellation':
        return {
          eventName: 'af_subscription_cancellation',
          eventValue: {
            ...baseValue,
            cancel_reason: data.cancelReason,
            period_type: data.periodType,
            is_trial_cancel: data.periodType === 'TRIAL',
          },
        };

      // UNCANCELLATION (user resubscribed)
      case 'uncancellation':
        return {
          eventName: 'af_subscription_reactivation',
          eventValue: {
            ...baseValue,
            period_type: data.periodType,
          },
        };

      // EXPIRATION
      case 'expiration':
        return {
          eventName: 'af_subscription_expired',
          eventValue: {
            ...baseValue,
            period_type: data.periodType,
            expiration_at: data.expirationAt,
          },
        };

      // REFUND
      case 'refund':
        return {
          eventName: 'af_refund',
          eventValue: {
            ...baseValue,
            af_revenue: data.proceeds, // Negative value for refunds
            af_price: data.price,
          },
        };

      // BILLING ISSUE
      case 'billing_issue':
        return {
          eventName: 'af_billing_issue',
          eventValue: {
            ...baseValue,
            period_type: data.periodType,
          },
        };

      // NON-RENEWING PURCHASE (one-time purchase)
      case 'non_renewing_purchase':
        return {
          eventName: 'af_purchase',
          eventValue: {
            ...baseValue,
            af_revenue: data.proceeds,
            af_price: data.price,
          },
        };

      // TEST events - skip
      case 'test':
        return null;

      default:
        return null;
    }
  }

  /**
   * Determine plan type from product ID
   */
  private getPlanType(productId: string): 'monthly' | 'yearly' | 'unknown' {
    const lowerProductId = productId.toLowerCase();
    if (lowerProductId.includes('year') || lowerProductId.includes('annual')) {
      return 'yearly';
    }
    if (lowerProductId.includes('month')) {
      return 'monthly';
    }
    return 'unknown';
  }
}

export const appsFlyerS2SService = new AppsFlyerS2SService();
