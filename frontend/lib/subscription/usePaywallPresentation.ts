import { usePlacement, useSuperwallEvents } from 'expo-superwall';
import { useCallback, useMemo, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { getSuperwallPlacementForAge } from './getSuperwallPlacementForAge';
import { appsFlyerService } from '@/services/appsflyer';
import { mixpanelService } from '@/services/mixpanel';
import { tiktokService } from '@/services/tiktok';
import { getDeviceId } from '@/lib/api';

type AccessOrigin = 'purchase' | 'restored' | 'existing';

export function usePaywallPresentation() {
  const superwallEnabled = process.env.EXPO_PUBLIC_ENABLE_SUPERWALL === 'true';
  const { user } = useAuth();
  const { onboardingData, updateData, nextPhase } = useOnboarding();

  const isPresentingRef = useRef(false);
  const hasGrantedAccessRef = useRef(false);
  const mainPaywallPlacementRef = useRef<string | null>(null);
  const currentPlacementRef = useRef<string | null>(null);
  const isRepresentingAfterDeclineRef = useRef(false);

  type RegisterPlacementFn = (options: {
    placement: string;
    feature: () => void;
  }) => Promise<void>;
  const registerPlacementRef = useRef<RegisterPlacementFn | null>(null);

  // Determine placement based on user's age
  const placement = useMemo(() => {
    const onboardingAge = onboardingData?.age;
    const profileAge = user?.user_metadata?.age ?? null;
    return getSuperwallPlacementForAge(onboardingAge ?? profileAge);
  }, [onboardingData, user]);

  // Listen for transaction events to track revenue with actual price (filters sandbox)
  useSuperwallEvents({
    onSuperwallEvent: (eventInfo) => {
      if (eventInfo.event.event === 'transactionComplete') {
        const product = (eventInfo.event as any).product;

        const price = product?.price;
        const currencyCode = product?.currencyCode || 'USD';
        const productIdentifier = product?.productIdentifier;
        const regionCode = product?.regionCode;
        const locale = product?.locale;

        // Detect trial: product has free trial and trial period days > 0
        const hasFreeTrial = product?.hasFreeTrial === true;
        const trialPeriodDays = product?.trialPeriodDays || 0;
        const isTrialStart = hasFreeTrial && trialPeriodDays > 0;

        const isDev = __DEV__;
        const planType = price >= 50 ? 'yearly' : 'monthly';

        console.log('[Paywall] Transaction complete:', {
          price,
          currencyCode,
          productIdentifier,
          isTrialStart,
          hasFreeTrial,
          trialPeriodDays,
        });

        // Log to backend for visibility (async to get deviceId)
        getDeviceId().then((deviceId) => {
          fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/analytics/subscription`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              price,
              currencyCode,
              planType,
              productIdentifier,
              regionCode,
              locale,
              isTrialStart,
              trialPeriodDays,
              isDev,
              deviceId,
              userId: user?.id || null,
            }),
          }).catch((e) => console.warn('[Paywall] Failed to log to backend:', e));
        });

        // Skip tracking in dev builds (TestFlight sandbox purchases will still be tracked)
        if (isDev) {
          console.log('[Paywall] Dev build - would track:', isTrialStart ? 'StartTrial' : 'Subscribe');
          return;
        }

        // TikTok: Track client-side (TikTok SAN requires direct SDK events)
        if (isTrialStart) {
          tiktokService.trackStartTrial(planType, trialPeriodDays);
        } else {
          tiktokService.trackSubscription(price, currencyCode, planType);
        }
        // Always track Purchase for revenue attribution
        tiktokService.trackPurchase(price, currencyCode, productIdentifier || planType);
        console.log('[Paywall] TikTok event tracked:', isTrialStart ? 'StartTrial' : 'Subscribe + Purchase');

        // NOTE: AppsFlyer subscription events are tracked SERVER-SIDE ONLY via Superwall webhooks
        // to prevent duplicate events being sent to AppsFlyer/Facebook.
        // See: backend/src/services/appsflyer.service.ts

        // NOTE: Mixpanel subscription lifecycle is handled via Superwall Dashboard integration:
        //    - Trial start/conversion (sw_trial_start, sw_trial_converted)
        //    - Renewal tracking (sw_renewal)
        //    - Refund tracking with automatic LTV adjustment (sw_refund)
        //    - Cancellation tracking (sw_subscription_cancelled)
      }
    },
  });

  // Handle successful access grant
  const handleAccessGranted = useCallback(
    async (origin: AccessOrigin, onSuccess?: () => void) => {
      if (hasGrantedAccessRef.current) {
        return;
      }

      hasGrantedAccessRef.current = true;

      // Update premium status
      await updateData({ subscriptionPurchased: true });

      // Revenue tracking is now handled by useSuperwallEvents onSuperwallEvent
      // to get actual transaction price and filter out sandbox purchases

      if (onSuccess) {
        onSuccess();
      } else {
        nextPhase();
      }
    },
    [updateData, nextPhase]
  );

  // Superwall placement callbacks
  const { registerPlacement, state } = usePlacement({
    onPresent() {
      if (!superwallEnabled) {
        return;
      }

      // FIX: Do NOT reset isRepresentingAfterDeclineRef here!
      // Resetting it allows stale feature() callbacks to slip through and grant access.
      // The flag should only be reset in feature() callbacks themselves.
      isPresentingRef.current = true;
      hasGrantedAccessRef.current = false;

      // Track paywall view
      appsFlyerService.trackPaywallView('onboarding');
      tiktokService.trackPaywallView(currentPlacementRef.current || 'onboarding');
      mixpanelService.trackPaywallViewed(currentPlacementRef.current || 'onboarding');
    },
    onDismiss(_, result) {
      if (!superwallEnabled) {
        return;
      }

      isPresentingRef.current = false;
      const dismissedPlacement = currentPlacementRef.current;

      if (result.type === 'purchased') {
        mainPaywallPlacementRef.current = null;
        currentPlacementRef.current = null;
        handleAccessGranted('purchase');
        return;
      }

      if (result.type === 'restored') {
        mainPaywallPlacementRef.current = null;
        currentPlacementRef.current = null;
        handleAccessGranted('restored');
        return;
      }

      // Check if transaction abandonment paywall was dismissed
      const taCondition1 = dismissedPlacement === 'transaction_abandon';
      const taCondition2 = !!mainPaywallPlacementRef.current;
      const taCondition3 = !!registerPlacementRef.current;

      if (taCondition1 && taCondition2 && taCondition3) {
        const mainPlacement = mainPaywallPlacementRef.current;
        currentPlacementRef.current = mainPlacement;

        isRepresentingAfterDeclineRef.current = true;

        setTimeout(async () => {
          if (registerPlacementRef.current && mainPlacement) {
            try {
              isPresentingRef.current = true;
              await registerPlacementRef.current({
                placement: mainPlacement,
                feature() {
                  isRepresentingAfterDeclineRef.current = false;
                },
              });
            } catch (error) {
              isPresentingRef.current = false;
              isRepresentingAfterDeclineRef.current = false;
            }
          }
        }, 300);
        return;
      }

      if (result.type === 'declined') {
        mixpanelService.trackPaywallDeclined(dismissedPlacement || 'unknown');
        // Re-present main paywall to keep user engaged
        const declineCondition1 = dismissedPlacement !== 'transaction_abandon';
        const declineCondition2 = !!registerPlacementRef.current;

        if (declineCondition1 && declineCondition2) {
          const placementToRepresent =
            dismissedPlacement || placement || mainPaywallPlacementRef.current;

          if (placementToRepresent && placementToRepresent !== 'transaction_abandon') {
            if (
              !mainPaywallPlacementRef.current ||
              mainPaywallPlacementRef.current === 'transaction_abandon'
            ) {
              mainPaywallPlacementRef.current = placementToRepresent;
            }

            isRepresentingAfterDeclineRef.current = true;

            setTimeout(async () => {
              if (registerPlacementRef.current && placementToRepresent) {
                try {
                  isPresentingRef.current = true;
                  currentPlacementRef.current = placementToRepresent;
                  await registerPlacementRef.current({
                    placement: placementToRepresent,
                    feature() {
                      isRepresentingAfterDeclineRef.current = false;
                    },
                  });
                } catch (error) {
                  isPresentingRef.current = false;
                  isRepresentingAfterDeclineRef.current = false;
                }
              }
            }, 300);
            return;
          }
        }

        return;
      }

      mainPaywallPlacementRef.current = null;
      currentPlacementRef.current = null;
    },
    onSkip(reason) {
      if (!superwallEnabled) {
        return;
      }

      isPresentingRef.current = false;
      console.warn('[Paywall] Paywall skipped:', reason.type);
    },
    onError(error) {
      if (!superwallEnabled) {
        return;
      }

      isPresentingRef.current = false;
      console.error('[Paywall] Paywall error:', error);
    },
  });

  const presentPaywall = useCallback(
    async (options?: { onSuccess?: () => void; placement?: string }) => {
      if (!superwallEnabled) {
        if (options?.onSuccess) {
          options.onSuccess();
        } else {
          nextPhase();
        }
        return;
      }

      if (isPresentingRef.current) {
        return;
      }

      // Subscription check is handled by Superwall's entitlement system in Dashboard
      // If user has entitlement, feature() callback is called instead of showing paywall

      const targetPlacement = options?.placement || placement;

      if (!targetPlacement) {
        return;
      }

      currentPlacementRef.current = targetPlacement;

      const isTransactionAbandonment = targetPlacement === 'transaction_abandon';
      if (!isTransactionAbandonment && !mainPaywallPlacementRef.current) {
        mainPaywallPlacementRef.current = targetPlacement;
      }

      hasGrantedAccessRef.current = false;
      registerPlacementRef.current = registerPlacement;

      try {
        await registerPlacement({
          placement: targetPlacement,
          feature() {
            // CRITICAL: Check if we're in a re-presentation flow
            // If so, this callback was triggered by Superwall "giving up" after multiple dismissals
            // We should NOT grant access in this case - user must purchase or restore
            if (isRepresentingAfterDeclineRef.current) {
              isRepresentingAfterDeclineRef.current = false;
              return;
            }

            // Superwall determined user has access - grant it
            mainPaywallPlacementRef.current = null;
            currentPlacementRef.current = null;
            handleAccessGranted('existing', options?.onSuccess);
          },
        });
      } catch (error) {
        isPresentingRef.current = false;
        currentPlacementRef.current = null;
      }
    },
    [handleAccessGranted, placement, registerPlacement, nextPhase, superwallEnabled]
  );

  return {
    presentPaywall,
    isPresenting: isPresentingRef.current,
    placement,
    state,
  };
}
