import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { Config } from '../config';
import { appsFlyerS2SService, SuperwallWebhookEvent } from '../services/appsflyer.service';

const router = Router();

/**
 * Verify Superwall webhook using custom header
 * Superwall sends the secret in the X-Webhook-Secret header
 */
function verifySuperwallWebhook(secret: string | undefined): boolean {
  if (!Config.superwall.webhookSecret) {
    // If no secret configured, skip verification (development mode)
    console.warn('[Webhook] No Superwall webhook secret configured, skipping verification');
    return true;
  }

  if (!secret) {
    console.warn('[Webhook] No webhook secret header provided');
    return false;
  }

  return secret === Config.superwall.webhookSecret;
}

/**
 * POST /webhook/superwall - Handle Superwall subscription webhook events
 *
 * This endpoint receives real-time subscription events from Superwall and
 * forwards them to AppsFlyer for server-side attribution.
 *
 * Events: initial_purchase, renewal, cancellation, uncancellation,
 *         expiration, refund, billing_issue, non_renewing_purchase
 */
router.post('/superwall', async (req: Request, res: Response) => {
  const secret = req.headers['x-webhook-secret'] as string | undefined;

  // Verify webhook secret
  if (!verifySuperwallWebhook(secret)) {
    console.error('[Webhook] Invalid webhook secret');
    return res.status(401).json({ error: 'Invalid secret' });
  }

  const event = req.body as SuperwallWebhookEvent;

  // Log the event for debugging
  const timestamp = new Date().toISOString();
  console.log('\n' + '='.repeat(70));
  console.log('📦 SUPERWALL WEBHOOK EVENT');
  console.log('='.repeat(70));
  console.log(`Timestamp:        ${timestamp}`);
  console.log(`Event ID:         ${event.id}`);
  console.log(`Event Name:       ${event.name}`);
  console.log(`Period Type:      ${event.data?.periodType}`);
  console.log(`Price:            ${event.data?.price} ${event.data?.currencyCode}`);
  console.log(`Proceeds:         ${event.data?.proceeds} ${event.data?.currencyCode}`);
  console.log(`Product ID:       ${event.data?.productId}`);
  console.log(`Transaction ID:   ${event.data?.transactionId}`);
  console.log(`User ID:          ${event.data?.originalAppUserId}`);
  console.log(`Environment:      ${event.data?.environment}`);
  console.log(`Store:            ${event.data?.store}`);
  console.log(`Is Trial Conv:    ${event.data?.isTrialConversion || false}`);
  console.log('='.repeat(70) + '\n');

  // Skip test events
  if (event.name === 'test') {
    console.log('[Webhook] Test event received, acknowledging');
    return res.json({ received: true, test: true });
  }

  // Get original user ID from Superwall (this should be the Supabase user ID)
  const userId = event.data?.originalAppUserId;

  if (!userId) {
    console.warn('[Webhook] No user ID in event, cannot forward to AppsFlyer');
    return res.json({ received: true, forwarded: false, reason: 'no_user_id' });
  }

  try {
    // Look up user to get their AppsFlyer ID
    // First try direct user lookup (for users identified with userId)
    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, appsFlyerId: true },
    });

    // If not found, the userId might be a deviceId from pre-login purchases
    // Look up OnboardingData by deviceId to find the linked user
    if (!user) {
      console.log(`[Webhook] User not found by ID, trying deviceId lookup: ${userId}`);
      const onboardingData = await prisma.onboardingData.findUnique({
        where: { deviceId: userId },
        select: { userId: true },
      });

      if (onboardingData?.userId) {
        console.log(`[Webhook] Found linked user via deviceId: ${onboardingData.userId}`);
        user = await prisma.user.findUnique({
          where: { id: onboardingData.userId },
          select: { id: true, appsFlyerId: true },
        });
      }
    }

    if (!user) {
      console.warn(`[Webhook] User not found (tried both userId and deviceId): ${userId}`);
      return res.json({ received: true, forwarded: false, reason: 'user_not_found' });
    }

    if (!user.appsFlyerId) {
      console.warn(`[Webhook] User ${user.id} has no AppsFlyer ID stored`);
      return res.json({ received: true, forwarded: false, reason: 'no_appsflyer_id' });
    }

    // Forward to AppsFlyer S2S (use resolved user.id, not original userId which might be deviceId)
    const success = await appsFlyerS2SService.handleSuperwallEvent(
      event,
      user.appsFlyerId,
      user.id
    );

    if (success) {
      console.log(`[Webhook] Event forwarded to AppsFlyer for user ${user.id}`);
    } else {
      console.warn(`[Webhook] Failed to forward event to AppsFlyer for user ${user.id}`);
    }

    return res.json({
      received: true,
      forwarded: success,
      eventName: event.name,
      periodType: event.data?.periodType,
    });
  } catch (error) {
    console.error('[Webhook] Error processing event:', error);
    // Still return 200 to acknowledge receipt (Superwall will retry on 5xx)
    return res.json({ received: true, forwarded: false, error: 'processing_error' });
  }
});

/**
 * GET /webhook/superwall - Health check for webhook endpoint
 */
router.get('/superwall', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    endpoint: 'superwall-webhook',
    configured: !!Config.superwall.webhookSecret,
  });
});

export default router;
