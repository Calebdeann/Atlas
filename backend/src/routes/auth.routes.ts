import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { createClient } from '@supabase/supabase-js';
import { Config } from '../config';

const router = Router();
const supabase = createClient(Config.supabase.url, Config.supabase.serviceRoleKey);

// POST /auth/signup - Create new user account
router.post('/signup', async (req, res) => {
  try {
    const { email, password, onboardingData } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // 1. Create Supabase auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm for now
    });

    if (authError) {
      return res.status(400).json({ error: authError.message });
    }

    if (!authData.user) {
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // 2. Create application user record
    const user = await prisma.user.create({
      data: {
        id: authData.user.id,
        email,
      },
    });

    // 3. If onboarding data provided, save it
    if (onboardingData) {
      const { onboardingSkipCode, ...responses } = onboardingData;
      await prisma.onboardingData.create({
        data: {
          userId: user.id,
          responses,
          onboardingSkipCode: onboardingSkipCode || null,
        },
      });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
      },
      message: 'Account created successfully'
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// POST /auth/login - Sign in user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    res.json({
      session: data.session,
      user: data.user,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
