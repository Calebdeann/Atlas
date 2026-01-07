import { Router } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../lib/prisma';

const router = Router();

// POST /checkin - Create or update daily check-in
router.post('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { mood, cravings, activities, notes } = req.body;

    // Get today's date at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find existing check-in for today
    const existingCheckIn = await prisma.dailyCheckIn.findFirst({
      where: {
        userId,
        date: {
          gte: today,
        },
      },
    });

    let checkIn;
    if (existingCheckIn) {
      // Update existing check-in
      checkIn = await prisma.dailyCheckIn.update({
        where: { id: existingCheckIn.id },
        data: {
          mood,
          cravings: cravings || 0,
          activities: activities || [],
          notes,
        },
      });
    } else {
      // Create new check-in with date set to midnight
      checkIn = await prisma.dailyCheckIn.create({
        data: {
          userId,
          date: today, // Use midnight date instead of full timestamp
          mood,
          cravings: cravings || 0,
          activities: activities || [],
          notes,
        },
      });
    }

    res.json({ checkIn });
  } catch (error) {
    console.error('Error creating/updating check-in:', error);
    res.status(500).json({ error: 'Failed to create/update check-in' });
  }
});

// GET /checkin - Get user's check-ins
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { limit = '30', offset = '0' } = req.query;

    const checkIns = await prisma.dailyCheckIn.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    res.json({ checkIns });
  } catch (error) {
    console.error('Error fetching check-ins:', error);
    res.status(500).json({ error: 'Failed to fetch check-ins' });
  }
});

// GET /checkin/today - Get today's check-in
router.get('/today', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkIn = await prisma.dailyCheckIn.findFirst({
      where: {
        userId,
        date: {
          gte: today,
        },
      },
      orderBy: {
        date: 'desc', // Get the most recent one if multiple exist
      },
    });

    res.json({ checkIn });
  } catch (error) {
    console.error('Error fetching today\'s check-in:', error);
    res.status(500).json({ error: 'Failed to fetch check-in' });
  }
});

// GET /checkin/stats - Get check-in statistics
router.get('/stats', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const checkIns = await prisma.dailyCheckIn.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });

    const totalCheckIns = checkIns.length;
    const avgCravings = checkIns.length > 0
      ? checkIns.reduce((sum: number, c: { cravings: number }) => sum + c.cravings, 0) / checkIns.length
      : 0;

    const moodCounts = checkIns.reduce((acc: Record<string, number>, c: { mood: string }) => {
      acc[c.mood] = (acc[c.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    res.json({
      totalCheckIns,
      avgCravings: Math.round(avgCravings * 10) / 10,
      moodCounts,
    });
  } catch (error) {
    console.error('Error fetching check-in stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
