import { useEffect } from 'react';
import { useSuperwallEvents } from 'expo-superwall';
import { useAuth } from '@/contexts/AuthContext';
import { useSuperwallIdentity } from '@/lib/subscription';

/**
 * SuperwallIntegration Component
 *
 * This component syncs the authenticated user with Superwall
 * It identifies the user in Superwall when they sign in
 * and signs them out when they log out.
 */
export function SuperwallIntegration() {
  const { user } = useAuth();
  const { identify, reset, setUserAttributes, isConfigured } = useSuperwallIdentity();

  // Identify user when authenticated
  useEffect(() => {
    if (!isConfigured) return;

    if (user?.id) {
      identify(user.id, { restorePaywallAssignments: false }).catch((error) => {
        console.warn('[Superwall] identify failed:', error);
      });

      if (user.email) {
        setUserAttributes({ email: user.email }).catch((error) => {
          console.warn('[Superwall] setUserAttributes failed:', error);
        });
      }
    } else {
      reset().catch(() => undefined);
    }
  }, [identify, isConfigured, reset, setUserAttributes, user]);

  // Listen to Superwall events
  useSuperwallEvents({
    onSubscriptionStatusChange: (status) => {
      console.log('[Superwall] Subscription status changed:', status.status);
    },
  });

  // This component doesn't render anything
  return null;
}
