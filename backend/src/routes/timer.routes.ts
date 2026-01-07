import { Router } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../lib/prisma';

const router = Router();

// POST /timer/start - Initialize smokeless timer
router.post('/start', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { quitDate, cigarettesPerDay, costPerPack, cigarettesPerPack } = req.body;

    const timer = await prisma.smokelessTimer.upsert({
      where: { userId },
      create: {
        userId,
        quitDate: new Date(quitDate || new Date()),
        cigarettesPerDay: cigarettesPerDay || 20,
        costPerPack: costPerPack || 10.0,
        cigarettesPerPack: cigarettesPerPack || 20,
      },
      update: {
        quitDate: new Date(quitDate || new Date()),
        cigarettesPerDay: cigarettesPerDay || 20,
        costPerPack: costPerPack || 10.0,
        cigarettesPerPack: cigarettesPerPack || 20,
      },
    });

    res.json({ timer });
  } catch (error) {
    console.error('Error starting timer:', error);
    res.status(500).json({ error: 'Failed to start timer' });
  }
});

// GET /timer/stats - Get current timer stats (calculated dynamically)
router.get('/stats', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    // Auto-create timer if not exists (default to now as quit date)
    // Include relapse count in the same query to avoid extra DB call
    const timer = await prisma.smokelessTimer.upsert({
      where: { userId },
      create: {
        userId,
        quitDate: new Date(),
        cigarettesPerDay: 20,
        costPerPack: 10.0,
        cigarettesPerPack: 20,
      },
      update: {},
      include: {
        relapses: {
          orderBy: { relapsedAt: 'desc' },
          take: 1,
        },
        _count: {
          select: { relapses: true },
        },
      },
    });

    // Calculate from most recent relapse, or original quit date if no relapses
    const now = new Date();
    const latestRelapse = timer.relapses[0];
    const effectiveQuitDate = latestRelapse ? new Date(latestRelapse.relapsedAt) : new Date(timer.quitDate);

    const timeSmokeFree = Math.max(0, Math.floor((now.getTime() - effectiveQuitDate.getTime()) / 1000)); // seconds

    const days = timeSmokeFree / 86400;
    const cigarettesAvoided = Math.floor(days * timer.cigarettesPerDay);

    const costPerCigarette = timer.costPerPack / timer.cigarettesPerPack;
    const moneySaved = cigarettesAvoided * costPerCigarette;

    // Approximate life years regained (11 minutes per cigarette)
    const minutesRegained = cigarettesAvoided * 11;
    const lifeYearsRegained = minutesRegained / (365.25 * 24 * 60);

    const stats = {
      originalQuitDate: timer.quitDate,
      currentStreakStart: effectiveQuitDate,
      relapseCount: timer._count.relapses,
      timeSmokeFree,
      days: Math.floor(days),
      hours: Math.floor((timeSmokeFree % 86400) / 3600),
      minutes: Math.floor((timeSmokeFree % 3600) / 60),
      seconds: timeSmokeFree % 60,
      cigarettesAvoided,
      moneySaved: Math.round(moneySaved * 100) / 100,
      lifeYearsRegained: Math.round(lifeYearsRegained * 100) / 100,
    };

    res.json({ stats });
  } catch (error) {
    console.error('Error fetching timer stats:', error);
    res.status(500).json({ error: 'Failed to fetch timer stats' });
  }
});

// PUT /timer/settings - Update timer settings
router.put('/settings', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { cigarettesPerDay, costPerPack, cigarettesPerPack } = req.body;

    const timer = await prisma.smokelessTimer.update({
      where: { userId },
      data: {
        cigarettesPerDay,
        costPerPack,
        cigarettesPerPack,
      },
    });

    res.json({ timer });
  } catch (error) {
    console.error('Error updating timer settings:', error);
    res.status(500).json({ error: 'Failed to update timer settings' });
  }
});

// POST /timer/relapse - Log a relapse (resets the timer)
router.post('/relapse', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { notes, relapseData } = req.body;

    const timer = await prisma.smokelessTimer.findUnique({
      where: { userId },
    });

    if (!timer) {
      return res.status(404).json({ error: 'Timer not found' });
    }

    const relapse = await prisma.relapse.create({
      data: {
        timerId: timer.id,
        relapsedAt: new Date(),
        notes,
        relapseData: relapseData || null,
      },
    });

    res.json({ relapse, message: 'Timer has been reset. You can do this!' });
  } catch (error) {
    console.error('Error logging relapse:', error);
    res.status(500).json({ error: 'Failed to log relapse' });
  }
});

export default router;
