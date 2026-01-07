import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import { Config } from '../config';
import { prisma } from '../lib/prisma';

// Cache of known user IDs to avoid DB lookup on every request
const knownUserIds = new Set<string>();

// Extend Express Request to include user data
export interface AuthRequest extends Request {
  userId?: string;
  user?: {
    id: string;
    email?: string;
    // Add other user fields as needed
  };
}

const supabase = createClient(
  Config.supabase.url,
  Config.supabase.serviceRoleKey // Use service role for backend
);

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid authorization header' });
      return;
    }

    const token = authHeader.substring(7);

    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    // Ensure user exists in database (only check DB if not in cache)
    if (!knownUserIds.has(user.id)) {
      await prisma.user.upsert({
        where: { id: user.id },
        create: { id: user.id, email: user.email || '' },
        update: {},
      });
      knownUserIds.add(user.id);
    }

    req.userId = user.id;
    req.user = {
      id: user.id,
      email: user.email,
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
}
