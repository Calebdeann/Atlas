import { Router } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /modules - Get all modules with lessons and user progress
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const modules = await prisma.module.findMany({
      orderBy: { order: 'asc' },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          include: {
            progress: {
              where: { userId },
            },
          },
        },
      },
    });

    // Transform to include completion status
    const modulesWithProgress = modules.map((module) => {
      const lessons = module.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        subheading: lesson.subheading,
        order: lesson.order,
        completed: lesson.progress.length > 0,
        completedAt: lesson.progress[0]?.completedAt || null,
      }));

      const completedLessons = lessons.filter((l) => l.completed).length;
      const totalLessons = lessons.length;

      return {
        id: module.id,
        name: module.name,
        timing: module.timing,
        icon: module.icon,
        color: module.color,
        order: module.order,
        lessons,
        completedLessons,
        totalLessons,
        isComplete: completedLessons === totalLessons,
      };
    });

    // Check if preparation module (order 0) is complete
    const preparationModule = modulesWithProgress.find((m) => m.order === 0);
    const preparationComplete = preparationModule?.isComplete || false;

    res.json({
      modules: modulesWithProgress,
      preparationComplete,
    });
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({ error: 'Failed to fetch modules' });
  }
});

// GET /modules/:moduleId/lessons/:lessonId - Get single lesson with slides
router.get('/:moduleId/lessons/:lessonId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { moduleId, lessonId } = req.params;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: true,
        progress: {
          where: { userId },
        },
      },
    });

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (lesson.moduleId !== moduleId) {
      return res.status(400).json({ error: 'Lesson does not belong to this module' });
    }

    res.json({
      lesson: {
        id: lesson.id,
        title: lesson.title,
        subheading: lesson.subheading,
        slides: lesson.slides,
        order: lesson.order,
        completed: lesson.progress.length > 0,
        completedAt: lesson.progress[0]?.completedAt || null,
        module: {
          id: lesson.module.id,
          name: lesson.module.name,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching lesson:', error);
    res.status(500).json({ error: 'Failed to fetch lesson' });
  }
});

// POST /modules/:moduleId/lessons/:lessonId/complete - Mark lesson as complete
router.post('/:moduleId/lessons/:lessonId/complete', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { moduleId, lessonId } = req.params;

    if (!lessonId || !moduleId) {
      return res.status(400).json({ error: 'Module ID and Lesson ID are required' });
    }

    // Verify lesson exists and belongs to module
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { module: true },
    });

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (lesson.moduleId !== moduleId) {
      return res.status(400).json({ error: 'Lesson does not belong to this module' });
    }

    // Check if previous lessons in module are completed (sequential order)
    if (lesson.order > 0) {
      const previousLessons = await prisma.lesson.findMany({
        where: {
          moduleId,
          order: { lt: lesson.order },
        },
        include: {
          progress: {
            where: { userId },
          },
        },
      });

      const allPreviousCompleted = previousLessons.every((l) => l.progress.length > 0);
      if (!allPreviousCompleted) {
        return res.status(400).json({ error: 'Previous lessons must be completed first' });
      }
    }

    // If not preparation module (order > 0), check if preparation is complete
    if (lesson.module.order > 0) {
      const preparationModule = await prisma.module.findFirst({
        where: { order: 0 },
        include: {
          lessons: {
            include: {
              progress: { where: { userId } },
            },
          },
        },
      });

      if (preparationModule) {
        const allPrepComplete = preparationModule.lessons.every((l) => l.progress.length > 0);
        if (!allPrepComplete) {
          return res.status(400).json({ error: 'Preparation module must be completed first' });
        }
      }
    }

    // Create progress record (upsert to handle duplicates)
    const progress = await prisma.userLessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      create: {
        userId,
        lessonId,
      },
      update: {},
    });

    res.json({ progress });
  } catch (error) {
    console.error('Error completing lesson:', error);
    res.status(500).json({ error: 'Failed to complete lesson' });
  }
});

export default router;
