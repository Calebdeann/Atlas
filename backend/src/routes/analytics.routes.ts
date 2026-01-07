import { Router, Request, Response } from 'express';

const router = Router();

// POST /analytics/subscription - Log subscription events (public endpoint)
router.post('/subscription', (req: Request, res: Response) => {
  const {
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
    userId,
  } = req.body;

  const timestamp = new Date().toISOString();
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const eventType = isTrialStart ? '🆓 TRIAL START' : '💰 SUBSCRIPTION';
  const appsFlyerEvent = isTrialStart ? 'af_start_trial' : 'af_subscribe';

  // Pretty log for easy visibility
  console.log('\n' + '='.repeat(60));
  console.log(eventType);
  console.log('='.repeat(60));
  console.log(`Timestamp:     ${timestamp}`);
  console.log(`Device ID:     ${deviceId || 'N/A'}`);
  console.log(`User ID:       ${userId || 'N/A (anonymous)'}`);
  console.log(`Price:         ${price} ${currencyCode}`);
  console.log(`Plan:          ${planType}`);
  console.log(`Product:       ${productIdentifier}`);
  if (isTrialStart) {
    console.log(`Trial Days:    ${trialPeriodDays}`);
  }
  console.log(`Region:        ${regionCode}`);
  console.log(`Locale:        ${locale}`);
  console.log(`IP:            ${ip}`);
  console.log(`Dev Build:     ${isDev ? 'YES' : 'NO'}`);
  console.log(`AppsFlyer:     ${isDev ? `❌ SKIPPED (would send ${appsFlyerEvent})` : `✅ ${appsFlyerEvent}`}`);
  console.log('='.repeat(60) + '\n');

  res.json({ received: true, timestamp, isTrialStart });
});

export default router;
