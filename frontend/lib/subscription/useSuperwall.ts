import { useSuperwall as useExpoSuperwall, useUser } from 'expo-superwall';
import { useRef, useCallback, useMemo } from 'react';

type UseUserReturn = ReturnType<typeof useUser>;

/**
 * Hook for user identity management ONLY - does NOT poll subscription status.
 * Use this in AuthProvider to avoid unnecessary subscription polling.
 */
export function useSuperwallIdentity() {
  const superwallEnabled = process.env.EXPO_PUBLIC_ENABLE_SUPERWALL === 'true';

  if (!superwallEnabled) {
    return {
      isConfigured: false,
      identify: async () => undefined,
      reset: async () => undefined,
      setUserAttributes: async () => undefined,
    };
  }

  const { isConfigured } = useExpoSuperwall();
  const { identify, signOut, update } = useUser();

  // Use refs to store latest functions without triggering re-renders
  const identifyRef = useRef(identify);
  const signOutRef = useRef(signOut);
  const updateRef = useRef(update);

  // Keep refs up to date
  identifyRef.current = identify;
  signOutRef.current = signOut;
  updateRef.current = update;

  // Stable wrapper functions that don't change between renders
  const safeIdentify = useCallback(
    async (userId: string, options?: Parameters<typeof identify>[1]) => {
      try {
        return await identifyRef.current(userId, options);
      } catch (error) {
        if (__DEV__) {
          console.warn('[Superwall] identify failed:', error);
        }
      }
    },
    []
  );

  const safeReset = useCallback(async () => {
    try {
      return await signOutRef.current();
    } catch (error) {
      if (__DEV__) {
        console.warn('[Superwall] signOut failed:', error);
      }
    }
  }, []);

  const safeSetUserAttributes = useCallback(
    async (attributes: Record<string, unknown>) => {
      try {
        return await updateRef.current(attributes);
      } catch (error) {
        if (__DEV__) {
          console.warn('[Superwall] update failed:', error);
        }
      }
    },
    []
  );

  return {
    isConfigured,
    identify: safeIdentify,
    reset: safeReset,
    setUserAttributes: safeSetUserAttributes,
  };
}

/**
 * Hook for subscription status - polls subscription state.
 * Only use this where you actually need subscription status.
 */
export function useAppSuperwall() {
  const superwallEnabled = process.env.EXPO_PUBLIC_ENABLE_SUPERWALL === 'true';

  if (!superwallEnabled) {
    return {
      isConfigured: false,
      isLoading: false,
      isActive: false,
      subscriptionStatus: { status: 'UNKNOWN' } as UseUserReturn['subscriptionStatus'],
      identify: async () => undefined,
      signOut: async () => undefined,
      refresh: async () => ({}),
      update: async () => undefined,
    };
  }

  const { isConfigured, isLoading } = useExpoSuperwall();
  const { identify, signOut, refresh, subscriptionStatus, update } = useUser();

  const isActive = useMemo(() => subscriptionStatus?.status === 'ACTIVE', [subscriptionStatus]);

  return {
    isConfigured,
    isLoading,
    isActive,
    subscriptionStatus,
    identify,
    signOut,
    refresh,
    update,
  };
}
