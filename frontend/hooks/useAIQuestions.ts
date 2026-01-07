import { useCallback, useEffect, useRef } from 'react';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { generateAIQuestions, generateAIInsights, AIQuestion, AIInsight } from '@/lib/api';

// Timestamp helper for logging
const timestamp = () => new Date().toISOString().split('T')[1].slice(0, 12);

/**
 * Hook to manage AI question generation for onboarding
 *
 * Triggers at C4 (stat insight buffer screen) after C5 (runningFrom) is completed
 * C4 acts as a loading buffer while AI questions are generated
 */
export function useAIQuestions() {
  const { onboardingData, aiQuestions, setAIQuestions, currentPhase } = useOnboarding();
  const hasTriggeredRef = useRef(false);
  const generationStartTimeRef = useRef<number | null>(null);

  /**
   * Trigger AI question generation
   * Called when entering C4 (after C5 runningFrom is answered)
   */
  const triggerGeneration = useCallback(async () => {
    // Prevent duplicate calls
    if (hasTriggeredRef.current || aiQuestions.isLoading || aiQuestions.isReady) {
      console.log(`[${timestamp()}] [AI Questions] Skipping - already triggered/loading/ready`);
      return;
    }

    // Validate we have enough data
    if (!onboardingData.name || !onboardingData.smokeType || onboardingData.cigarettesPerDay === undefined) {
      console.warn(`[${timestamp()}] [AI Questions] Missing required data for generation`);
      return;
    }

    hasTriggeredRef.current = true;
    generationStartTimeRef.current = Date.now();

    console.log(`[${timestamp()}] [AI Questions] ⏱️ Starting generation...`);
    console.log(`[${timestamp()}] [AI Questions] Context: name=${onboardingData.name}, triggers=${onboardingData.cravingTriggers?.join(',')}, runningFrom=${onboardingData.runningFrom?.join(',')}`);

    setAIQuestions({ questions: [], isLoading: true, isReady: false });

    try {
      const result = await generateAIQuestions({
        name: onboardingData.name,
        smokeType: onboardingData.smokeType,
        amountPerDay: onboardingData.cigarettesPerDay,
        packetPrice: onboardingData.packetPrice,
        age: onboardingData.age,
        ageStarted: onboardingData.ageStarted ? parseInt(onboardingData.ageStarted, 10) : undefined,
        triggers: onboardingData.cravingTriggers,
        runningFrom: onboardingData.runningFrom,
      });

      const elapsed = Date.now() - (generationStartTimeRef.current || Date.now());
      console.log(`[${timestamp()}] [AI Questions] ✅ Generated ${result.questions.length} questions in ${elapsed}ms`);

      // DEBUG: Log each question's details
      result.questions.forEach((q, i) => {
        console.log(`[${timestamp()}] [AI Questions] Q${i + 1}: "${q.question.substring(0, 50)}..." (${q.inputType}, ${q.options?.length || 0} options)`);
      });

      setAIQuestions({
        questions: result.questions,
        isLoading: false,
        isReady: true,
      });
    } catch (error) {
      const elapsed = Date.now() - (generationStartTimeRef.current || Date.now());
      console.error(`[${timestamp()}] [AI Questions] ❌ Generation failed after ${elapsed}ms:`, error);
      setAIQuestions({
        questions: [],
        isLoading: false,
        isReady: false,
        error: 'Failed to generate questions',
      });
    }
  }, [onboardingData, aiQuestions.isLoading, aiQuestions.isReady, setAIQuestions]);

  /**
   * Get a specific question by index (0-2)
   */
  const getQuestion = useCallback((index: number): AIQuestion | null => {
    if (!aiQuestions.isReady || index >= aiQuestions.questions.length) {
      return null;
    }
    return aiQuestions.questions[index];
  }, [aiQuestions]);

  /**
   * Check if questions are ready to be shown
   */
  const areQuestionsReady = aiQuestions.isReady && aiQuestions.questions.length > 0;

  // Auto-trigger generation when entering C4 (stat insight buffer phase)
  // Phase flow: C2 → C3 → C5 → C4 → D1
  // Triggering at C4 means all data (including runningFrom from C5) is collected
  // C4 is a buffer screen so user waits there while API completes
  useEffect(() => {
    // Primary trigger: at C4 (after C5 runningFrom is submitted)
    if (
      currentPhase === 'C4' &&
      !hasTriggeredRef.current &&
      !aiQuestions.isLoading &&
      !aiQuestions.isReady &&
      onboardingData.name &&
      onboardingData.smokeType &&
      onboardingData.cigarettesPerDay !== undefined
    ) {
      console.log(`[${timestamp()}] [AI Questions] 📍 Entered C4 (buffer phase) - triggering generation`);
      console.log(`[${timestamp()}] [AI Questions] Data: triggers=${onboardingData.cravingTriggers?.join(',') || 'none'}, runningFrom=${onboardingData.runningFrom?.join(',') || 'none'}`);
      triggerGeneration();
    }

    // Fallback trigger: at D1 if questions weren't generated yet
    if (
      currentPhase === 'D1' &&
      !hasTriggeredRef.current &&
      !aiQuestions.isLoading &&
      !aiQuestions.isReady &&
      onboardingData.name &&
      onboardingData.smokeType &&
      onboardingData.cigarettesPerDay !== undefined
    ) {
      console.log(`[${timestamp()}] [AI Questions] ⚠️ Reached D1 without questions - triggering fallback generation`);
      triggerGeneration();
    }
  }, [currentPhase, onboardingData, aiQuestions.isLoading, aiQuestions.isReady, triggerGeneration]);

  // Log phase transitions for debugging
  useEffect(() => {
    if (currentPhase.startsWith('C') || currentPhase.startsWith('D')) {
      console.log(`[${timestamp()}] [AI Questions] 📍 Phase: ${currentPhase} | isLoading=${aiQuestions.isLoading} | isReady=${aiQuestions.isReady} | questions=${aiQuestions.questions.length}`);
    }
  }, [currentPhase, aiQuestions.isLoading, aiQuestions.isReady, aiQuestions.questions.length]);

  return {
    questions: aiQuestions.questions,
    isLoading: aiQuestions.isLoading,
    isReady: areQuestionsReady,
    error: aiQuestions.error,
    getQuestion,
    triggerGeneration,
  };
}

/**
 * Hook to manage AI insights generation for onboarding
 *
 * Call triggerGeneration() after collecting AI question answers (D5 phase)
 * Insights will be ready by the time user reaches F4 phase
 */
export function useAIInsights() {
  const { onboardingData, updateData } = useOnboarding();
  const hasTriggeredRef = useRef(false);
  const isLoadingRef = useRef(false);

  /**
   * Trigger AI insights generation
   * Should be called after D5 (reflection break) to give time for API response
   */
  const triggerGeneration = useCallback(async (): Promise<AIInsight[]> => {
    // Prevent duplicate calls
    if (hasTriggeredRef.current || isLoadingRef.current) {
      return onboardingData.aiInsights || [];
    }

    // Validate we have enough data
    if (!onboardingData.name || !onboardingData.smokeType || onboardingData.cigarettesPerDay === undefined) {
      console.warn('[AI Insights] Missing required data for generation');
      return [];
    }

    hasTriggeredRef.current = true;
    isLoadingRef.current = true;

    try {
      const result = await generateAIInsights({
        name: onboardingData.name,
        age: onboardingData.age,
        smokeType: onboardingData.smokeType,
        amountPerDay: onboardingData.cigarettesPerDay,
        packetPrice: onboardingData.packetPrice,
        ageStarted: onboardingData.ageStarted ? parseInt(onboardingData.ageStarted, 10) : undefined,
        triggers: onboardingData.cravingTriggers,
        aiQuestionAnswers: onboardingData.aiQuestionAnswers?.map(qa => ({
          question: qa.question,
          answer: qa.answer,
        })),
        values: onboardingData.values,
      });

      // Store insights in onboarding data
      await updateData({ aiInsights: result.insights });

      console.log('[AI Insights] Generated successfully:', result.insights.length);
      isLoadingRef.current = false;
      return result.insights;
    } catch (error) {
      console.error('[AI Insights] Generation failed:', error);
      isLoadingRef.current = false;
      return [];
    }
  }, [onboardingData, updateData]);

  /**
   * Get stored insights
   */
  const getInsights = useCallback((): AIInsight[] => {
    return onboardingData.aiInsights || [];
  }, [onboardingData.aiInsights]);

  /**
   * Check if insights are ready
   */
  const areInsightsReady = (onboardingData.aiInsights?.length || 0) > 0;

  return {
    insights: onboardingData.aiInsights || [],
    isReady: areInsightsReady,
    getInsights,
    triggerGeneration,
  };
}
