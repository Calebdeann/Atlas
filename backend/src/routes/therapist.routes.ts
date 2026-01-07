import { Router, Response } from 'express';
import OpenAI from 'openai';
import { prisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';
import { THERAPIST_CONFIG } from '../config/therapist.config';

const router = Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Get today's messages
router.get('/messages', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    // Get start of today (UTC)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const messages = await prisma.therapistMessage.findMany({
      where: {
        userId,
        createdAt: { gte: today },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json({ messages });
  } catch (error) {
    console.error('Error fetching therapist messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send a message and get AI response
router.post('/chat', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    // Get today's message history for context
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const previousMessages = await prisma.therapistMessage.findMany({
      where: {
        userId,
        createdAt: { gte: today },
      },
      orderBy: { createdAt: 'asc' },
      take: 20, // Limit context window
    });

    // Save user message
    const userMessage = await prisma.therapistMessage.create({
      data: {
        userId,
        role: 'user',
        content: message.trim(),
      },
    });

    // Build message history for OpenAI
    const chatMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: THERAPIST_CONFIG.systemPrompt },
      ...previousMessages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user', content: message.trim() },
    ];

    // Get AI response
    const completion = await openai.chat.completions.create({
      model: THERAPIST_CONFIG.model,
      messages: chatMessages,
      temperature: THERAPIST_CONFIG.temperature,
      max_tokens: THERAPIST_CONFIG.maxTokens,
    });

    const aiContent = completion.choices[0]?.message?.content || "I'm here with you. Can you tell me more about what you're experiencing?";

    // Save AI response
    const aiMessage = await prisma.therapistMessage.create({
      data: {
        userId,
        role: 'assistant',
        content: aiContent,
      },
    });

    res.json({
      userMessage,
      aiMessage,
    });
  } catch (error) {
    console.error('Error in therapist chat:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

export default router;
