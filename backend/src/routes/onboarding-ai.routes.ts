import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import OpenAI from 'openai';

const router = Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Rate limiting for AI endpoints (public, no auth)
// 30 requests per minute per IP (allows 3 parallel calls per generation)
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: { error: 'Too many requests. Please wait a moment.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Types for AI question generation
interface GenerateQuestionsRequest {
  name: string;
  smokeType: string; // cigarettes, vapes, both, other
  amountPerDay: number;
  packetPrice?: number;
  age?: number;
  ageStarted?: number;
  triggers?: string[];
  previousAnswers?: Array<{
    question: string;
    answer: string | string[];
  }>;
}

interface AIQuestionOption {
  emoji: string;
  label: string;
}

interface AIQuestion {
  id: string;
  question: string;
  inputType: 'single_select' | 'multi_select';
  options: AIQuestionOption[];
}

interface GenerateQuestionsResponse {
  questions: AIQuestion[];
}

// Types for AI insights generation
interface GenerateInsightsRequest {
  name: string;
  age?: number;
  smokeType: string;
  amountPerDay: number;
  packetPrice?: number;
  ageStarted?: number;
  triggers?: string[];
  aiQuestionAnswers?: Array<{
    question: string;
    answer: string | string[];
  }>;
  values?: string[];
}

interface AIInsight {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

interface GenerateInsightsResponse {
  insights: AIInsight[];
}

// Dynamic question prompt generator
const generateQuestionPrompt = (questionIndex: 1 | 2 | 3, previousAnswers?: Array<{ question: string; answer: string | string[] }>) => {
  const alreadyAnsweredSection = previousAnswers?.length
    ? `
ALREADY ANSWERED (DO NOT re-ask these topics, use them to go DEEPER):
${previousAnswers.map((qa) => `Q: "${qa.question}"
A: ${Array.isArray(qa.answer) ? qa.answer.join(', ') : qa.answer}`).join('\n\n')}
`
    : '';

  const questionNumber = questionIndex === 1 ? 'first' : questionIndex === 2 ? 'second' : 'third';
  const useNameInstruction = questionIndex === 1
    ? 'Use their name at the START of the question'
    : questionIndex === 3
      ? 'Use their name at the END (e.g., "...right, [Name]?")'
      : 'Do NOT use their name';

  return `You are a compassionate smoking cessation counselor. Generate the ${questionNumber} of 3 personalized questions.

Your goal: Ask questions that help understand the user's PSYCHOLOGICAL relationship with smoking.
${alreadyAnsweredSection}
IMPORTANT RULES:
1. Each question should explore a DIFFERENT psychological area:
   - Emotional needs/triggers (what feeling they chase)
   - Hidden fears/avoidance (what they're running from)
   - Identity/self-image (who they are as a smoker)
   - Social dynamics (how smoking fits their relationships)
   - Deeper motivations (why they really smoke)
   - Quitting fears (what scares them about stopping)

2. ${useNameInstruction}
3. Build on previous answers - go DEEPER, don't repeat the same territory
4. Make options specific to what they've shared, not generic

CRITICAL LENGTH RULES:
- Question: MAX 15-20 words, conversational and direct
- Each option label: MAX 5-7 words
- Provide 5-6 options

${questionIndex === 3 ? 'Use inputType: "multi_select" for this question.' : 'Use inputType: "single_select" for this question.'}

Return JSON: {"question":{"id":"q${questionIndex}","question":"...","inputType":"${questionIndex === 3 ? 'multi_select' : 'single_select'}","options":[{"emoji":"😰","label":"..."},...]}}`;
};

// Legacy prompt for backwards compatibility (not used in new parallel flow)
const QUESTION_GENERATION_PROMPT = `You are a compassionate smoking cessation counselor. Generate 3 personalized questions.
Return JSON: {"questions":[{"id":"q1","question":"...","inputType":"single_select","options":[{"emoji":"😰","label":"..."}]}]}`;

const INSIGHTS_GENERATION_PROMPT = `You are an expert smoking cessation analyst. Generate 2-3 short, punchy insights based on the user's profile.

Rules:
1. Each insight should feel like a "they really understand me" moment
2. Be specific to THEIR situation, not generic advice
3. Frame insights positively - as understanding, not judgment
4. Use their name naturally where appropriate
5. Each insight should have:
   - A short, punchy title (3-5 words MAX)
   - A BRIEF description (10-15 words MAX, one short sentence)
   - A single emoji that captures the insight's emotion

Return ONLY valid JSON matching this exact structure:
{
  "insights": [
    {
      "id": "i1",
      "title": "...",
      "description": "...",
      "emoji": "💡"
    }
  ]
}`;

// Fallback questions if AI fails
const FALLBACK_QUESTIONS: AIQuestion[] = [
  {
    id: 'fallback_q1',
    question: 'What was happening in your life when you first started smoking?',
    inputType: 'single_select',
    options: [
      { emoji: '👥', label: 'Peer pressure / social situations' },
      { emoji: '😰', label: 'Stress or difficult life events' },
      { emoji: '🔥', label: 'Curiosity or rebellion' },
      { emoji: '👨‍👩‍👧', label: 'Family members smoked' },
      { emoji: '😎', label: 'To fit in or look cool' },
      { emoji: '😶', label: 'Boredom or habit formation' },
    ],
  },
  {
    id: 'fallback_q2',
    question: 'When a craving hits, what feeling are you really searching for?',
    inputType: 'single_select',
    options: [
      { emoji: '😌', label: 'Calm & relief' },
      { emoji: '🧘', label: 'A mental break' },
      { emoji: '🤲', label: 'Something to do with my hands' },
      { emoji: '🎯', label: 'Clarity & focus' },
      { emoji: '🚀', label: 'Escape from reality' },
      { emoji: '🤝', label: 'Connection with others' },
    ],
  },
  {
    id: 'fallback_q3',
    question: 'How would you describe your relationship with smoking?',
    inputType: 'single_select',
    options: [
      { emoji: '💔', label: 'Love-hate' },
      { emoji: '🔗', label: 'Dependent' },
      { emoji: '🌀', label: 'Complicated' },
      { emoji: '☠️', label: 'Toxic' },
      { emoji: '🛋️', label: 'Comfortable' },
      { emoji: '😔', label: 'Shameful' },
    ],
  },
];

// Fallback insights if AI fails
const FALLBACK_INSIGHTS: AIInsight[] = [
  {
    id: 'fallback_i1',
    title: 'Pattern Recognition',
    description: 'Your triggers match patterns 73% of successful quitters overcame.',
    emoji: '🧠',
  },
  {
    id: 'fallback_i2',
    title: 'Ready for Change',
    description: 'Your self-awareness puts you ahead of most quitters.',
    emoji: '💡',
  },
];

// Timestamp helper for backend logging
const timestamp = () => new Date().toISOString();

// Request type for single question generation
interface GenerateSingleQuestionRequest extends GenerateQuestionsRequest {
  questionIndex: 1 | 2 | 3;
}

/**
 * POST /onboarding/ai/generate-question
 * Generate a SINGLE personalized question (for parallel calls)
 * Public endpoint with rate limiting
 */
router.post('/generate-question', aiRateLimiter, async (req: Request, res: Response) => {
  const requestStartTime = Date.now();

  try {
    const body = req.body as GenerateSingleQuestionRequest;
    const { questionIndex } = body;

    // Validate required fields
    if (!body.name || !body.smokeType || body.amountPerDay === undefined) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    if (!questionIndex || ![1, 2, 3].includes(questionIndex)) {
      res.status(400).json({ error: 'questionIndex must be 1, 2, or 3' });
      return;
    }

    console.log(`[${timestamp()}] [AI Q${questionIndex}] ⏱️ Request received`);

    // Build compact user context
    const userContext = `Name: ${body.name}${body.age ? `, Age: ${body.age}` : ''}, Smokes: ${body.smokeType}, ${body.amountPerDay}/day${body.triggers?.length ? `, Triggers: ${body.triggers.join(', ')}` : ''}`;

    // Generate dynamic prompt based on previous answers
    const prompt = generateQuestionPrompt(questionIndex, body.previousAnswers);

    try {
      const openaiStartTime = Date.now();
      console.log(`[${timestamp()}] [AI Q${questionIndex}] 🚀 Calling OpenAI...`);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4.1-nano',
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: userContext },
        ],
        temperature: 0,
        response_format: { type: 'json_object' },
      });

      const openaiElapsed = Date.now() - openaiStartTime;
      console.log(`[${timestamp()}] [AI Q${questionIndex}] ✅ OpenAI responded in ${openaiElapsed}ms`);

      const content = completion.choices[0]?.message?.content;
      console.log(`[${timestamp()}] [AI Q${questionIndex}] 📤 Output: ${content}`);

      if (!content) {
        throw new Error('No content in response');
      }

      const parsed = JSON.parse(content) as { question: AIQuestion };

      if (!parsed.question || !parsed.question.options?.length) {
        throw new Error('Invalid response structure');
      }

      // Validate and normalize the question
      const question: AIQuestion = {
        id: parsed.question.id || `q${questionIndex}`,
        question: parsed.question.question,
        inputType: parsed.question.inputType === 'multi_select' ? 'multi_select' : 'single_select',
        options: parsed.question.options.map((opt: any) => ({
          emoji: opt.emoji || '•',
          label: opt.label || String(opt),
        })),
      };

      const totalElapsed = Date.now() - requestStartTime;
      console.log(`[${timestamp()}] [AI Q${questionIndex}] 📤 Response sent in ${totalElapsed}ms total`);

      res.json({ question, questionIndex });
    } catch (aiError) {
      console.error(`[${timestamp()}] [AI Q${questionIndex}] ❌ Failed, using fallback:`, aiError);
      res.json({ question: FALLBACK_QUESTIONS[questionIndex - 1], questionIndex });
    }
  } catch (error) {
    console.error(`[${timestamp()}] [AI Question] ❌ Error:`, error);
    res.status(500).json({ error: 'Failed to generate question' });
  }
});

/**
 * POST /onboarding/ai/generate-questions
 * Generate personalized psychological questions based on user profile
 * Public endpoint with rate limiting (LEGACY - kept for backwards compatibility)
 */
router.post('/generate-questions', aiRateLimiter, async (req: Request, res: Response) => {
  const requestStartTime = Date.now();
  console.log(`[${timestamp()}] [AI Questions] ⏱️ Request received`);

  try {
    const body = req.body as GenerateQuestionsRequest;

    // Validate required fields
    if (!body.name || !body.smokeType || body.amountPerDay === undefined) {
      res.status(400).json({ error: 'Missing required fields: name, smokeType, amountPerDay' });
      return;
    }

    // Build user context for the AI
    const userContext = `
User Profile:
- Name: ${body.name}
${body.age ? `- Age: ${body.age}` : ''}
- Smokes: ${body.smokeType}
- Amount: ${body.amountPerDay} per day
${body.packetPrice ? `- Packet price: $${body.packetPrice}` : ''}
${body.ageStarted ? `- Started smoking at age: ${body.ageStarted}` : ''}
${body.triggers?.length ? `- Craving triggers: ${body.triggers.join(', ')}` : ''}

${body.previousAnswers?.length ? `ALREADY ANSWERED (do not re-ask these - use them to go deeper):
${body.previousAnswers.map((qa) => `Q: "${qa.question}"
A: ${Array.isArray(qa.answer) ? qa.answer.join(', ') : qa.answer}`).join('\n\n')}` : ''}
`;

    // DEBUG: Log full input prompt
    console.log(`\n${'='.repeat(80)}`);
    console.log(`[${timestamp()}] [AI Questions] 📥 FULL INPUT PROMPT:`);
    console.log(`${'='.repeat(80)}`);
    console.log(`\n--- SYSTEM PROMPT ---\n${QUESTION_GENERATION_PROMPT}`);
    console.log(`\n--- USER CONTEXT ---\n${userContext}`);
    console.log(`${'='.repeat(80)}\n`);

    try {
      const openaiStartTime = Date.now();
      console.log(`[${timestamp()}] [AI Questions] 🚀 Calling OpenAI...`);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4.1-nano', // Fastest model for low latency
        messages: [
          { role: 'system', content: QUESTION_GENERATION_PROMPT },
          { role: 'user', content: userContext },
        ],
        temperature: 0,
        response_format: { type: 'json_object' },
      });

      const openaiElapsed = Date.now() - openaiStartTime;
      console.log(`[${timestamp()}] [AI Questions] ✅ OpenAI responded in ${openaiElapsed}ms`);

      const content = completion.choices[0]?.message?.content;

      // DEBUG: Log full output JSON
      console.log(`\n${'='.repeat(80)}`);
      console.log(`[${timestamp()}] [AI Questions] 📤 FULL OUTPUT JSON:`);
      console.log(`${'='.repeat(80)}`);
      console.log(content);
      console.log(`${'='.repeat(80)}\n`);

      if (!content) {
        throw new Error('No content in response');
      }

      const parsed = JSON.parse(content) as GenerateQuestionsResponse;
      console.log(`[${timestamp()}] [AI Questions] Parsed ${parsed.questions?.length || 0} questions`);

      // Validate response structure
      if (!parsed.questions || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error('Invalid response structure');
      }

      // Validate and filter questions - only allow single_select or multi_select with valid options
      const validatedQuestions = parsed.questions
        .filter((q) => {
          // Must have options array with items
          if (!q.options || !Array.isArray(q.options) || q.options.length === 0) {
            console.warn('[AI Questions] Filtering out question without options:', q);
            return false;
          }
          // Must be single_select or multi_select
          if (q.inputType !== 'single_select' && q.inputType !== 'multi_select') {
            console.warn('[AI Questions] Filtering out non-selection question:', q);
            return false;
          }
          return true;
        })
        .map((q, index) => ({
          id: q.id || `q${index + 1}`,
          question: q.question,
          inputType: q.inputType as 'single_select' | 'multi_select',
          // Ensure options have emoji and label structure
          options: q.options.map((opt: any) => {
            // If option is already in correct format
            if (typeof opt === 'object' && opt.emoji && opt.label) {
              return { emoji: opt.emoji, label: opt.label };
            }
            // If option is a string like "😰 To escape stress", parse it
            if (typeof opt === 'string') {
              const emojiMatch = opt.match(/^(\p{Emoji})\s*(.+)$/u);
              if (emojiMatch) {
                return { emoji: emojiMatch[1], label: emojiMatch[2] };
              }
              // No emoji found, use default
              return { emoji: '•', label: opt };
            }
            return { emoji: '•', label: String(opt) };
          }),
        }));

      // If no valid questions after filtering, use fallbacks
      if (validatedQuestions.length === 0) {
        console.warn(`[${timestamp()}] [AI Questions] ⚠️ No valid questions after filtering, using fallbacks`);
        const totalElapsed = Date.now() - requestStartTime;
        console.log(`[${timestamp()}] [AI Questions] 📤 Response sent (fallbacks) in ${totalElapsed}ms total`);
        res.json({ questions: FALLBACK_QUESTIONS });
        return;
      }

      const totalElapsed = Date.now() - requestStartTime;
      console.log(`[${timestamp()}] [AI Questions] 📤 Response sent (${validatedQuestions.length} questions) in ${totalElapsed}ms total`);
      res.json({ questions: validatedQuestions });
    } catch (aiError) {
      console.error(`[${timestamp()}] [AI Questions] ❌ Generation failed, using fallbacks:`, aiError);
      const totalElapsed = Date.now() - requestStartTime;
      console.log(`[${timestamp()}] [AI Questions] 📤 Response sent (fallbacks) in ${totalElapsed}ms total`);
      res.json({ questions: FALLBACK_QUESTIONS });
    }
  } catch (error) {
    console.error(`[${timestamp()}] [AI Questions] ❌ Error in generate-questions:`, error);
    res.status(500).json({ error: 'Failed to generate questions' });
  }
});

/**
 * POST /onboarding/ai/generate-insights
 * Generate personalized insights based on user profile and answers
 * Public endpoint with rate limiting
 */
router.post('/generate-insights', aiRateLimiter, async (req: Request, res: Response) => {
  try {
    const body = req.body as GenerateInsightsRequest;

    // Validate required fields
    if (!body.name || !body.smokeType || body.amountPerDay === undefined) {
      res.status(400).json({ error: 'Missing required fields: name, smokeType, amountPerDay' });
      return;
    }

    // Build comprehensive user context for insights
    const userContext = `
User Profile:
- Name: ${body.name}
${body.age ? `- Age: ${body.age}` : ''}
- Smokes: ${body.smokeType}
- Amount: ${body.amountPerDay} per day
${body.packetPrice ? `- Packet price: $${body.packetPrice}` : ''}
${body.ageStarted ? `- Started smoking at age: ${body.ageStarted}` : ''}
${body.triggers?.length ? `- Craving triggers: ${body.triggers.join(', ')}` : ''}
${body.values?.length ? `- What matters most to them: ${body.values.join(', ')}` : ''}

${body.aiQuestionAnswers?.length ? `
Their answers to personalized questions:
${body.aiQuestionAnswers.map((qa, i) => `
Q${i + 1}: ${qa.question}
A${i + 1}: ${Array.isArray(qa.answer) ? qa.answer.join(', ') : qa.answer}
`).join('')}
` : ''}
`;

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4.1-nano',
        messages: [
          { role: 'system', content: INSIGHTS_GENERATION_PROMPT },
          { role: 'user', content: userContext },
        ],
        temperature: 0,
        response_format: { type: 'json_object' },
      });

      const content = completion.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No content in response');
      }

      const parsed = JSON.parse(content) as GenerateInsightsResponse;

      // Validate response structure
      if (!parsed.insights || !Array.isArray(parsed.insights) || parsed.insights.length === 0) {
        throw new Error('Invalid response structure');
      }

      // Ensure each insight has required fields
      const validatedInsights = parsed.insights.map((insight, index) => ({
        id: insight.id || `i${index + 1}`,
        title: insight.title,
        description: insight.description,
        emoji: (insight as any).emoji || '💡',
      }));

      res.json({ insights: validatedInsights });
    } catch (aiError) {
      console.error('AI insights generation failed, using fallbacks:', aiError);
      res.json({ insights: FALLBACK_INSIGHTS });
    }
  } catch (error) {
    console.error('Error in generate-insights:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

export default router;
