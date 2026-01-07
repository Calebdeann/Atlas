import { Router, Response } from 'express';
import OpenAI from 'openai';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { COMMUNITY_CONFIG } from '../config/community.config';

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Helper: Calculate days smoke-free
function calculateDaysSmokeFree(quitDate: Date): number {
  const now = new Date();
  const diff = now.getTime() - quitDate.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

// Helper: Moderate content
async function moderateContent(content: string): Promise<boolean> {
  try {
    const completion = await openai.chat.completions.create({
      model: COMMUNITY_CONFIG.moderation.model,
      messages: [
        { role: 'system', content: COMMUNITY_CONFIG.moderation.systemPrompt },
        { role: 'user', content },
      ],
      max_tokens: COMMUNITY_CONFIG.moderation.maxTokens,
      response_format: { type: 'json_object' },
    });

    const response = completion.choices[0]?.message?.content;
    if (!response) return false;

    const parsed = JSON.parse(response);
    return parsed.valid === true;
  } catch (error) {
    console.error('Moderation error:', error);
    return false; // Fail closed
  }
}

// Helper: Format post with user data (queries run in parallel)
async function formatPost(post: any, currentUserId: string) {
  const [timer, likeCount, hasLiked, replyCount] = await Promise.all([
    prisma.smokelessTimer.findUnique({ where: { userId: post.userId } }),
    prisma.postLike.count({ where: { postId: post.id } }),
    prisma.postLike.findUnique({
      where: { postId_userId: { postId: post.id, userId: currentUserId } },
    }),
    prisma.reply.count({ where: { postId: post.id } }),
  ]);

  return {
    id: post.id,
    content: post.content,
    createdAt: post.createdAt,
    user: {
      id: post.user.id,
      username: post.user.username || 'Anonymous',
      profilePictureUrl: post.user.profilePictureUrl,
    },
    daysSmokeFree: timer ? calculateDaysSmokeFree(timer.quitDate) : 0,
    likeCount,
    hasLiked: !!hasLiked,
    replyCount,
  };
}

// Helper: Format reply with user data (queries run in parallel)
async function formatReply(reply: any, currentUserId: string) {
  const [timer, likeCount, hasLiked] = await Promise.all([
    prisma.smokelessTimer.findUnique({ where: { userId: reply.userId } }),
    prisma.replyLike.count({ where: { replyId: reply.id } }),
    prisma.replyLike.findUnique({
      where: { replyId_userId: { replyId: reply.id, userId: currentUserId } },
    }),
  ]);

  return {
    id: reply.id,
    content: reply.content,
    createdAt: reply.createdAt,
    user: {
      id: reply.user.id,
      username: reply.user.username || 'Anonymous',
      profilePictureUrl: reply.user.profilePictureUrl,
    },
    daysSmokeFree: timer ? calculateDaysSmokeFree(timer.quitDate) : 0,
    likeCount,
    hasLiked: !!hasLiked,
  };
}

// ==================== Posts ====================

// Get all posts (paginated, most recent first) - OPTIMIZED: Single raw SQL query
router.get('/posts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const limit = Math.min(
      parseInt(req.query.limit as string) || COMMUNITY_CONFIG.pagination.defaultLimit,
      COMMUNITY_CONFIG.pagination.maxLimit
    );
    const offset = parseInt(req.query.offset as string) || 0;

    const [posts, totalResult] = await Promise.all([
      prisma.$queryRaw<Array<{
        id: string;
        content: string;
        created_at: Date;
        user_id: string;
        username: string | null;
        profile_picture_url: string | null;
        quit_date: Date | null;
        like_count: bigint;
        reply_count: bigint;
        has_liked: boolean;
      }>>`
        SELECT
          p.id,
          p.content,
          p."createdAt" as created_at,
          p."userId" as user_id,
          u.username,
          u.profile_picture_url,
          t."quitDate" as quit_date,
          (SELECT COUNT(*) FROM post_likes WHERE "postId" = p.id) as like_count,
          (SELECT COUNT(*) FROM replies WHERE "postId" = p.id) as reply_count,
          EXISTS(SELECT 1 FROM post_likes WHERE "postId" = p.id AND "userId" = ${userId}::uuid) as has_liked
        FROM posts p
        JOIN users u ON p."userId" = u.id
        LEFT JOIN smokeless_timers t ON p."userId" = t."userId"
        ORDER BY p."createdAt" DESC
        LIMIT ${limit}
        OFFSET ${offset}
      `,
      prisma.post.count(),
    ]);

    const formattedPosts = posts.map((p) => ({
      id: p.id,
      content: p.content,
      createdAt: p.created_at,
      user: {
        id: p.user_id,
        username: p.username || 'Anonymous',
        profilePictureUrl: p.profile_picture_url,
      },
      daysSmokeFree: p.quit_date ? calculateDaysSmokeFree(p.quit_date) : 0,
      likeCount: Number(p.like_count),
      hasLiked: p.has_liked,
      replyCount: Number(p.reply_count),
    }));

    res.json({ posts: formattedPosts, total: totalResult });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Get single post with replies - OPTIMIZED: Single raw SQL query
router.get('/posts/:postId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { postId } = req.params;

    const result = await prisma.$queryRaw<Array<{
      post_id: string;
      post_content: string;
      post_created_at: Date;
      post_user_id: string;
      post_username: string | null;
      post_profile_picture_url: string | null;
      post_quit_date: Date | null;
      post_like_count: bigint;
      post_reply_count: bigint;
      post_has_liked: boolean;
      reply_id: string | null;
      reply_content: string | null;
      reply_created_at: Date | null;
      reply_user_id: string | null;
      reply_username: string | null;
      reply_profile_picture_url: string | null;
      reply_quit_date: Date | null;
      reply_like_count: bigint | null;
      reply_has_liked: boolean | null;
    }>>`
      SELECT
        p.id as post_id,
        p.content as post_content,
        p."createdAt" as post_created_at,
        p."userId" as post_user_id,
        pu.username as post_username,
        pu.profile_picture_url as post_profile_picture_url,
        pt."quitDate" as post_quit_date,
        (SELECT COUNT(*) FROM post_likes WHERE "postId" = p.id) as post_like_count,
        (SELECT COUNT(*) FROM replies WHERE "postId" = p.id) as post_reply_count,
        EXISTS(SELECT 1 FROM post_likes WHERE "postId" = p.id AND "userId" = ${userId}::uuid) as post_has_liked,
        r.id as reply_id,
        r.content as reply_content,
        r."createdAt" as reply_created_at,
        r."userId" as reply_user_id,
        ru.username as reply_username,
        ru.profile_picture_url as reply_profile_picture_url,
        rt."quitDate" as reply_quit_date,
        (SELECT COUNT(*) FROM reply_likes WHERE "replyId" = r.id) as reply_like_count,
        EXISTS(SELECT 1 FROM reply_likes WHERE "replyId" = r.id AND "userId" = ${userId}::uuid) as reply_has_liked
      FROM posts p
      JOIN users pu ON p."userId" = pu.id
      LEFT JOIN smokeless_timers pt ON p."userId" = pt."userId"
      LEFT JOIN replies r ON r."postId" = p.id
      LEFT JOIN users ru ON r."userId" = ru.id
      LEFT JOIN smokeless_timers rt ON r."userId" = rt."userId"
      WHERE p.id = ${postId}::uuid
      ORDER BY r."createdAt" ASC
    `;

    const firstRow = result[0];
    if (!firstRow) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    const formattedPost = {
      id: firstRow.post_id,
      content: firstRow.post_content,
      createdAt: firstRow.post_created_at,
      user: {
        id: firstRow.post_user_id,
        username: firstRow.post_username || 'Anonymous',
        profilePictureUrl: firstRow.post_profile_picture_url,
      },
      daysSmokeFree: firstRow.post_quit_date
        ? calculateDaysSmokeFree(firstRow.post_quit_date)
        : 0,
      likeCount: Number(firstRow.post_like_count),
      hasLiked: firstRow.post_has_liked,
      replyCount: Number(firstRow.post_reply_count),
    };

    const formattedReplies = result
      .filter((row) => row.reply_id !== null)
      .map((row) => ({
        id: row.reply_id!,
        content: row.reply_content!,
        createdAt: row.reply_created_at!,
        user: {
          id: row.reply_user_id!,
          username: row.reply_username || 'Anonymous',
          profilePictureUrl: row.reply_profile_picture_url,
        },
        daysSmokeFree: row.reply_quit_date
          ? calculateDaysSmokeFree(row.reply_quit_date)
          : 0,
        likeCount: Number(row.reply_like_count ?? 0),
        hasLiked: row.reply_has_liked ?? false,
      }));

    res.json({ post: formattedPost, replies: formattedReplies });
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Create post
router.post('/posts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { content } = req.body;

    // Validate length
    if (!content || typeof content !== 'string') {
      res.status(400).json({ error: 'Content is required' });
      return;
    }

    const trimmed = content.trim();
    if (trimmed.length < COMMUNITY_CONFIG.post.minLength) {
      res.status(400).json({ error: 'Content too short' });
      return;
    }
    if (trimmed.length > COMMUNITY_CONFIG.post.maxLength) {
      res.status(400).json({ error: `Content exceeds ${COMMUNITY_CONFIG.post.maxLength} characters` });
      return;
    }

    // Moderate
    const isValid = await moderateContent(trimmed);
    if (!isValid) {
      console.log('Post rejected by moderation:', trimmed);
      res.status(400).json({ error: 'Your message was filtered by our moderation system' });
      return;
    }

    const post = await prisma.post.create({
      data: { userId, content: trimmed },
      include: { user: true },
    });

    const formatted = await formatPost(post, userId);
    res.status(201).json({ post: formatted });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// ==================== Replies ====================

// Create reply
router.post('/posts/:postId/replies', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { postId } = req.params;
    const { content } = req.body;

    if (!postId) {
      res.status(400).json({ error: 'Post ID is required' });
      return;
    }

    // Check post exists
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    // Validate length
    if (!content || typeof content !== 'string') {
      res.status(400).json({ error: 'Content is required' });
      return;
    }

    const trimmed = content.trim();
    if (trimmed.length < COMMUNITY_CONFIG.reply.minLength) {
      res.status(400).json({ error: 'Content too short' });
      return;
    }
    if (trimmed.length > COMMUNITY_CONFIG.reply.maxLength) {
      res.status(400).json({ error: `Content exceeds ${COMMUNITY_CONFIG.reply.maxLength} characters` });
      return;
    }

    // Moderate
    const isValid = await moderateContent(trimmed);
    if (!isValid) {
      console.log('Reply rejected by moderation:', trimmed);
      res.status(400).json({ error: 'Your message was filtered by our moderation system' });
      return;
    }

    const reply = await prisma.reply.create({
      data: { postId, userId, content: trimmed },
      include: { user: true },
    });

    const formatted = await formatReply(reply, userId);
    res.status(201).json({ reply: formatted });
  } catch (error) {
    console.error('Error creating reply:', error);
    res.status(500).json({ error: 'Failed to create reply' });
  }
});

// ==================== User Profile ====================

// Get user profile
router.get('/users/:userId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const timer = await prisma.smokelessTimer.findUnique({
      where: { userId },
    });

    const daysSmokeFree = timer ? calculateDaysSmokeFree(timer.quitDate) : 0;

    res.json({
      user: {
        id: user.id,
        username: user.username || 'Anonymous',
        profilePictureUrl: user.profilePictureUrl,
      },
      daysSmokeFree,
      quitDate: timer?.quitDate,
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// ==================== Likes ====================

// Toggle post like
router.post('/posts/:postId/like', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { postId } = req.params;

    if (!postId) {
      res.status(400).json({ error: 'Post ID is required' });
      return;
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    const existing = await prisma.postLike.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
      res.json({ liked: false });
    } else {
      await prisma.postLike.create({ data: { postId, userId } });
      res.json({ liked: true });
    }
  } catch (error) {
    console.error('Error toggling post like:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

// Toggle reply like
router.post('/replies/:replyId/like', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { replyId } = req.params;

    if (!replyId) {
      res.status(400).json({ error: 'Reply ID is required' });
      return;
    }

    const reply = await prisma.reply.findUnique({ where: { id: replyId } });
    if (!reply) {
      res.status(404).json({ error: 'Reply not found' });
      return;
    }

    const existing = await prisma.replyLike.findUnique({
      where: { replyId_userId: { replyId, userId } },
    });

    if (existing) {
      await prisma.replyLike.delete({ where: { id: existing.id } });
      res.json({ liked: false });
    } else {
      await prisma.replyLike.create({ data: { replyId, userId } });
      res.json({ liked: true });
    }
  } catch (error) {
    console.error('Error toggling reply like:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

export default router;
