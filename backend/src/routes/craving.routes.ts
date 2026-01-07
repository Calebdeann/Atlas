import { Router } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../lib/prisma';

const router = Router();

// POST /craving - Log a craving event
router.post('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const {
      intensity,
      trigger,
      location,
      emotion,
      coping,
      panicFlowUsed,
      overcome,
      notes,
    } = req.body;

    const cravingLog = await prisma.cravingLog.create({
      data: {
        userId,
        timestamp: new Date(),
        intensity: intensity || 5,
        trigger,
        location,
        emotion,
        coping: coping || [],
        panicFlowUsed: panicFlowUsed || false,
        overcome: overcome || false,
        notes,
      },
    });

    res.json({ cravingLog });
  } catch (error) {
    console.error('Error logging craving:', error);
    res.status(500).json({ error: 'Failed to log craving' });
  }
});

// GET /craving - Get user's craving logs
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { limit = '50', offset = '0' } = req.query;

    const cravings = await prisma.cravingLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    res.json({ cravings });
  } catch (error) {
    console.error('Error fetching cravings:', error);
    res.status(500).json({ error: 'Failed to fetch cravings' });
  }
});

// GET /craving/stats - Get craving statistics
router.get('/stats', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const cravings = await prisma.cravingLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
    });

    const totalCravings = cravings.length;
    const avgIntensity = cravings.length > 0
      ? cravings.reduce((sum: number, c: { intensity: number }) => sum + c.intensity, 0) / cravings.length
      : 0;

    const overcomeRate = cravings.length > 0
      ? (cravings.filter((c: { overcome: boolean }) => c.overcome).length / cravings.length) * 100
      : 0;

    const panicFlowUsage = cravings.filter((c: { panicFlowUsed: boolean }) => c.panicFlowUsed).length;

    // Top triggers
    const triggerCounts = cravings.reduce((acc: Record<string, number>, c: { trigger: string | null }) => {
      if (c.trigger) {
        acc[c.trigger] = (acc[c.trigger] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const topTriggers = Object.entries(triggerCounts)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 5);

    res.json({
      totalCravings,
      avgIntensity: Math.round(avgIntensity * 10) / 10,
      overcomeRate: Math.round(overcomeRate * 10) / 10,
      panicFlowUsage,
      topTriggers: topTriggers.map(([trigger, count]) => ({ trigger, count })),
    });
  } catch (error) {
    console.error('Error fetching craving stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// PATCH /craving/:id - Update craving log (e.g., mark as overcome)
router.patch('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const updates = req.body;

    // Verify ownership
    const existing = await prisma.cravingLog.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ error: 'Craving log not found' });
    }

    const cravingLog = await prisma.cravingLog.update({
      where: { id },
      data: updates,
    });

    res.json({ cravingLog });
  } catch (error) {
    console.error('Error updating craving log:', error);
    res.status(500).json({ error: 'Failed to update craving log' });
  }
});

export default router;
