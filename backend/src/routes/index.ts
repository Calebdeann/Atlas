import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import timerRoutes from './timer.routes';
import checkinRoutes from './checkin.routes';
import cravingRoutes from './craving.routes';
import modulesRoutes from './modules.routes';
import therapistRoutes from './therapist.routes';
import communityRoutes from './community.routes';
import analyticsRoutes from './analytics.routes';
import webhookRoutes from './webhook.routes';
import onboardingAiRoutes from './onboarding-ai.routes';

const router = Router();

// Health check
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Smokeless API'
  });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/timer', timerRoutes);
router.use('/checkin', checkinRoutes);
router.use('/craving', cravingRoutes);
router.use('/modules', modulesRoutes);
router.use('/therapist', therapistRoutes);
router.use('/community', communityRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/webhook', webhookRoutes);
router.use('/onboarding/ai', onboardingAiRoutes);

export default router;
