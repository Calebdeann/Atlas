import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../lib/prisma';
import { Config } from '../config';

const router = Router();
const supabase = createClient(Config.supabase.url, Config.supabase.serviceRoleKey);

// GET /user/profile - Get user profile
router.get('/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        profilePictureUrl: true,
        createdAt: true,
        onboardingData: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// POST /user/onboarding/anonymous - Save onboarding data for anonymous users (no auth required)
router.post('/onboarding/anonymous', async (req, res) => {
  try {
    const { deviceId, phase, ...responses } = req.body;

    if (!deviceId) {
      return res.status(400).json({ error: 'deviceId is required' });
    }

    // Get existing data to merge responses
    const existing = await prisma.onboardingData.findUnique({
      where: { deviceId },
    });

    const existingResponses = (existing?.responses as Record<string, unknown>) || {};

    // Mark the phase as completed
    const completedPhases = (existingResponses.completedPhases as Record<string, boolean>) || {};
    if (phase) {
      completedPhases[phase] = true;
    }

    const mergedResponses = {
      ...existingResponses,
      ...responses,
      completedPhases,
    };

    const data = await prisma.onboardingData.upsert({
      where: { deviceId },
      create: {
        deviceId,
        responses: mergedResponses,
      },
      update: {
        responses: mergedResponses,
      },
    });

    res.json({ data });
  } catch (error) {
    console.error('Error saving anonymous onboarding data:', error);
    res.status(500).json({ error: 'Failed to save onboarding data' });
  }
});

// POST /user/onboarding - Save or update onboarding data (authenticated - links deviceId to userId)
router.post('/onboarding', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { deviceId, onboardingSkipCode, ...responses } = req.body;

    // Log if skip code is being saved
    if (onboardingSkipCode) {
      console.log(`[UserOnboarding] user ${userId} skipped onboarding with code ${onboardingSkipCode}`);
    }

    // Check both device and user data in parallel to reduce latency
    const [existingByDevice, existingByUser] = await Promise.all([
      deviceId
        ? prisma.onboardingData.findUnique({ where: { deviceId } })
        : Promise.resolve(null),
      prisma.onboardingData.findUnique({ where: { userId } }),
    ]);

    // If we have both device data and user data (shouldn't normally happen), merge them
    // If we only have device data, link it to the user
    // If we only have user data, just update it

    if (existingByDevice && !existingByUser) {
      // Link the anonymous data to this user
      const existingResponses = (existingByDevice.responses as Record<string, unknown>) || {};
      const mergedResponses = { ...existingResponses, ...responses };

      const data = await prisma.onboardingData.update({
        where: { deviceId },
        data: {
          userId,
          responses: mergedResponses,
          ...(onboardingSkipCode && { onboardingSkipCode }),
        },
      });

      return res.json({ data });
    }

    // Standard upsert by userId
    const existingResponses = (existingByUser?.responses as Record<string, unknown>) ||
                              (existingByDevice?.responses as Record<string, unknown>) || {};
    const mergedResponses = { ...existingResponses, ...responses };

    // If there's orphaned device data, delete it since we're creating/updating user data
    if (existingByDevice && existingByUser) {
      await prisma.onboardingData.delete({ where: { deviceId } });
    }

    const data = await prisma.onboardingData.upsert({
      where: { userId },
      create: {
        userId,
        deviceId: deviceId || null,
        responses: mergedResponses,
        onboardingSkipCode: onboardingSkipCode || null,
      },
      update: {
        responses: mergedResponses,
        ...(deviceId && { deviceId }),
        ...(onboardingSkipCode && { onboardingSkipCode }),
      },
    });

    res.json({ data });
  } catch (error) {
    console.error('Error saving onboarding data:', error);
    res.status(500).json({ error: 'Failed to save onboarding data' });
  }
});

// GET /user/onboarding - Get onboarding data
router.get('/onboarding', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const data = await prisma.onboardingData.findUnique({
      where: { userId },
    });

    res.json({ data });
  } catch (error) {
    console.error('Error fetching onboarding data:', error);
    res.status(500).json({ error: 'Failed to fetch onboarding data' });
  }
});

// PUT /user/profile-picture - Update profile picture URL
router.put('/profile-picture', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { url } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Profile picture URL is required' });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { profilePictureUrl: url },
    });

    res.json({ success: true, url });
  } catch (error) {
    console.error('Error updating profile picture:', error);
    res.status(500).json({ error: 'Failed to update profile picture' });
  }
});

// DELETE /user/account - Delete user account and all associated data
router.delete('/account', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    // 1. Delete user from database (cascades to all related tables)
    await prisma.user.delete({
      where: { id: userId },
    });

    // 2. Delete user from Supabase auth
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);

    if (authError) {
      console.error('Error deleting Supabase auth user:', authError);
      // User data is already deleted from DB, so we log but don't fail
    }

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// PUT /user/appsflyer-id - Store AppsFlyer device ID for server-side attribution
router.put('/appsflyer-id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { appsFlyerId } = req.body;

    if (!appsFlyerId || typeof appsFlyerId !== 'string') {
      return res.status(400).json({ error: 'appsFlyerId is required' });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { appsFlyerId },
    });

    console.log(`[User] AppsFlyer ID stored for user ${userId}: ${appsFlyerId}`);

    res.json({ success: true });
  } catch (error) {
    console.error('Error storing AppsFlyer ID:', error);
    res.status(500).json({ error: 'Failed to store AppsFlyer ID' });
  }
});

export default router;
