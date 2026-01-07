import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { appsFlyerService } from '@/services/appsflyer';
import { mixpanelService } from '@/services/mixpanel';
import { tiktokService } from '@/services/tiktok';
import { syncAnonymousOnboarding } from '@/lib/api';

// Onboarding phase type - NEW LESSLY FLOW (50 screens)
// Phase 0: Entry Gate (5 screens) - 01-05
// Phase 1: Primary Identification (1 screen) - 06
// Phase 2: Acquisition Source (1 screen) - 07
// Phase 3: Consumption Baseline (4 screens) - 08-11
// Phase 4: User Identity (2 screens) - 12-13
// Phase 5: Personal Background (1 screen) - 14
// Phase 6: Motivation Layer (1 screen) - 15
// Phase 7: Motivation Amplifier (3 screens) - 16-18
// Phase 8: Quit History Branch (2 screens) - 19-20
// Phase 9: Anticipated Difficulty (1 screen) - 21
// Phase 10: Objection Handling (2 screens) - 22-23
// Phase 11: Progressive Micro-Wins (4 screens) - 24-27
// Phase 12: Social Proof Wall (2 screens) - 28-29
// Phase 13: Analysis Loading (1 screen) - 30
// Phase 14: Results Breakdown (2 screens) - 31-32
// Phase 15: Two Paths Forward (1 screen) - 33
// Phase 16: Neuroscience Reveal (4 screens) - 34-37
// Phase 17: 72-Hour Roadmap (1 screen) - 38
// Phase 18: Method & Science (2 screens) - 39-40
// Phase 19: Rank Projection (1 screen) - 41
// Phase 20: Social Proof Testimonials (1 screen) - 42
// Phase 21: Commitment Conditioning (6 screens) - 43-48
// Phase 22: The Vow (2 screens) - 49-50

export type OnboardingPhase =
  // Phase 0: Entry Gate
  | '01-Welcome'
  | '02-MascotIntro'
  | '03-AssistantIdentity'
  | '04-Validation'
  | '05-SetupContext'
  // Phase 1: Primary Identification
  | '06-WhatToQuit'
  // Phase 2: Acquisition Source
  | '07-HowHeard'
  // Phase 3: Your Age
  | '08-YourAge'
  // Phase 4: Consumption Baseline
  | '09-CigarettesPerDay'
  | '10-PackCost'
  | '11-CostProjection'
  // Phase 5: User Identity
  | '12-YourName'
  | '13-PersonalizedGreeting'
  | '13.5-TransitionToPersonal'
  // Phase 5: Personal Background
  | '14-WhenStarted'
  // Phase 6: Motivation Layer
  | '15-QuitMotive'
  // Phase 7: Motivation Amplifier
  | '16-QuittingHard'
  | '17-But'
  | '18-Effectiveness'
  // Phase 8: Quit History Branch
  | '19-TriedBefore'
  | '20-MostDifficult'
  // Phase 9: Anticipated Difficulty
  | '21-HardestPart'
  // Phase 10: Objection Handling
  | '22-ObjectionHandling'
  | '23-MotivationTieIn'
  // Phase 11: Progressive Micro-Wins
  | '24-WellDone'
  | '25-PeopleWhoMakeIt'
  | '27-InFact'
  // Phase 12: Social Proof Wall
  | '28-PeopleLikeYou'
  | '29-GetYourPlan'
  // Phase 13: Analysis Loading
  | '30-Calculating'
  // Phase 14: Results Breakdown
  | '31-Results'
  // Phase 16: Neuroscience Reveal
  | '34-Wow'
  | '35-BrainDependent'
  | '36-CanBeReversed'
  | '37-ShowYouHow'
  // Phase 17: 72-Hour Roadmap
  | '38-Roadmap'
  // Phase 18: Method & Science
  | '40-ProvenScience'
  // Phase 19: Rank Projection
  | '41-RankProjection'
  // Phase 20: Social Proof Testimonials
  | '42-Testimonials'
  // Phase 21: Commitment Conditioning
  | '43-ForThisToWork'
  | '44-TakesCommitment'
  | '45-Remember'
  | '46-GoalsMeanNothing'
  | '48-TimeToVow'
  // Phase 22: The Vow
  | '49-TheVow'
  // Phase 23: Paywall & Completion
  | '50-Paywall'
  | '51-WelcomeDayOne'
  | '52-Login'
  | '53-ReturningUserLogin'  // Special: returning users from Welcome (not in main flow)
  | 'COMPLETE';

// User responses collected during onboarding
export interface OnboardingData {
  // Phase 1: What are you trying to quit?
  quitType?: 'cigarettes' | 'vaping' | 'weed' | 'other';

  // Phase 2: How did you hear about Smokeless?
  acquisitionSource?: 'instagram' | 'tiktok' | 'appstore' | 'friend' | 'other';

  // Phase 3: Your age
  age?: number;

  // Phase 4: Consumption baseline
  cigarettesPerDay?: number;
  packCost?: number;

  // Phase 4: User identity
  name?: string;

  // Phase 5: Personal background
  whenStarted?: 'under18' | '18-24' | '25-34' | '35-45' | '45+';

  // Phase 6: Motivation
  quitMotives?: string[];

  // Phase 8: Quit history
  triedBefore?: boolean;
  mostDifficult?: string[];

  // Phase 9: Anticipated difficulty
  hardestPart?: string[];

  // Phase 22: The Vow
  hasSignedVow?: boolean;

  // Auth
  hasSignedInEarly?: boolean;

  // Subscription
  subscriptionPurchased?: boolean;
  subscriptionType?: 'monthly' | 'yearly';

  // Timer
  quitDate?: string;
  timerStarted?: string;
}

interface OnboardingContextType {
  currentPhase: OnboardingPhase;
  onboardingData: OnboardingData;
  isOnboardingComplete: boolean;
  buttonAppearDelay: number;
  buttonText: string;
  typingComplete: boolean;

  // Navigation
  goToPhase: (phase: OnboardingPhase) => Promise<void>;
  nextPhase: () => Promise<void>;
  previousPhase: () => Promise<void>;
  setButtonAppearDelay: (delay: number) => void;
  setButtonText: (text: string) => void;
  setTypingComplete: (complete: boolean) => void;

  // Data management
  updateData: (data: Partial<OnboardingData>) => Promise<void>;

  // Reset (for dev)
  resetOnboarding: () => Promise<void>;

  // Loading state
  isLoading: boolean;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CURRENT_PHASE: '@smokeless/onboarding_phase_v2',
  ONBOARDING_DATA: '@smokeless/onboarding_data_v2',
  ONBOARDING_COMPLETE: '@smokeless/onboarding_complete_v2',
};

// Define the phase flow
const PHASE_FLOW: OnboardingPhase[] = [
  // Phase 0: Entry Gate
  '01-Welcome',
  '02-MascotIntro',
  '03-AssistantIdentity',
  '04-Validation',
  '05-SetupContext',
  // Phase 1: Primary Identification
  '06-WhatToQuit',
  // Phase 2: Acquisition Source
  '07-HowHeard',
  // Phase 3: Your Age
  '08-YourAge',
  // Phase 4: Consumption Baseline
  '09-CigarettesPerDay',
  '10-PackCost',
  '11-CostProjection',
  // Phase 5: User Identity
  '12-YourName',
  '13-PersonalizedGreeting',
  '13.5-TransitionToPersonal',
  // Phase 5: Personal Background
  '14-WhenStarted',
  // Phase 6: Motivation Layer
  '15-QuitMotive',
  // Phase 7: Motivation Amplifier
  '16-QuittingHard',
  '17-But',
  '18-Effectiveness',
  // Phase 8: Quit History Branch
  '19-TriedBefore',
  '20-MostDifficult',
  // Phase 9: Anticipated Difficulty
  '21-HardestPart',
  // Phase 10: Objection Handling
  '22-ObjectionHandling',
  '23-MotivationTieIn',
  // Phase 11: Progressive Micro-Wins
  '24-WellDone',
  '25-PeopleWhoMakeIt',
  '27-InFact',
  // Phase 12: Social Proof Wall
  '28-PeopleLikeYou',
  '29-GetYourPlan',
  // Phase 13: Analysis Loading
  '30-Calculating',
  // Phase 14: Results Breakdown
  '31-Results',
  // Phase 16: Neuroscience Reveal
  '34-Wow',
  '35-BrainDependent',
  '36-CanBeReversed',
  '37-ShowYouHow',
  // Phase 17: 72-Hour Roadmap
  '38-Roadmap',
  // Phase 18: Method & Science
  '40-ProvenScience',
  // Phase 19: Rank Projection
  '41-RankProjection',
  // Phase 20: Social Proof Testimonials
  '42-Testimonials',
  // Phase 21: Commitment Conditioning
  '43-ForThisToWork',
  '44-TakesCommitment',
  '45-Remember',
  '46-GoalsMeanNothing',
  '48-TimeToVow',
  // Phase 22: The Vow
  '49-TheVow',
  // Phase 23: Paywall & Completion
  '50-Paywall',
  '51-WelcomeDayOne',
  '52-Login',
  'COMPLETE',
];

// Phase names for analytics
const PHASE_NAMES: Record<OnboardingPhase, string> = {
  '01-Welcome': 'Welcome',
  '02-MascotIntro': 'Mascot Introduction',
  '03-AssistantIdentity': 'Assistant Identity',
  '04-Validation': 'Validation',
  '05-SetupContext': 'Setup Context',
  '06-WhatToQuit': 'What To Quit',
  '07-HowHeard': 'How Heard',
  '08-YourAge': 'Your Age',
  '09-CigarettesPerDay': 'Cigarettes Per Day',
  '10-PackCost': 'Pack Cost',
  '11-CostProjection': 'Cost Projection',
  '12-YourName': 'Your Name',
  '13-PersonalizedGreeting': 'Personalized Greeting',
  '13.5-TransitionToPersonal': 'Transition To Personal',
  '14-WhenStarted': 'When Started',
  '15-QuitMotive': 'Quit Motive',
  '16-QuittingHard': 'Quitting Hard',
  '17-But': 'But',
  '18-Effectiveness': 'Effectiveness',
  '19-TriedBefore': 'Tried Before',
  '20-MostDifficult': 'Most Difficult',
  '21-HardestPart': 'Hardest Part',
  '22-ObjectionHandling': 'Objection Handling',
  '23-MotivationTieIn': 'Motivation Tie In',
  '24-WellDone': 'Well Done',
  '25-PeopleWhoMakeIt': 'People Who Make It',
  '27-InFact': 'In Fact',
  '28-PeopleLikeYou': 'People Like You',
  '29-GetYourPlan': 'Get Your Plan',
  '30-Calculating': 'Calculating',
  '31-Results': 'Results',
  '34-Wow': 'Wow',
  '35-BrainDependent': 'Brain Dependent',
  '36-CanBeReversed': 'Can Be Reversed',
  '37-ShowYouHow': 'Show You How',
  '38-Roadmap': 'Roadmap',
  '40-ProvenScience': 'Proven Science',
  '41-RankProjection': 'Rank Projection',
  '42-Testimonials': 'Testimonials',
  '43-ForThisToWork': 'For This To Work',
  '44-TakesCommitment': 'Takes Commitment',
  '45-Remember': 'Remember',
  '46-GoalsMeanNothing': 'Goals Mean Nothing',
  '48-TimeToVow': 'Time To Vow',
  '49-TheVow': 'The Vow',
  '50-Paywall': 'Paywall',
  '51-WelcomeDayOne': 'Welcome Day One',
  '52-Login': 'Login',
  '53-ReturningUserLogin': 'Returning User Login',
  'COMPLETE': 'Complete',
};

// Phases where back navigation is allowed
// Disabled only for: first screen, after greeting personalization, loading, after all questions, and paywall
const BACK_NAVIGATION_ALLOWED: Record<OnboardingPhase, boolean> = {
  '01-Welcome': false,           // First screen - nothing to go back to
  '02-MascotIntro': true,
  '03-AssistantIdentity': true,
  '04-Validation': true,
  '05-SetupContext': true,
  '06-WhatToQuit': true,
  '07-HowHeard': true,
  '08-YourAge': true,
  '09-CigarettesPerDay': true,
  '10-PackCost': true,
  '11-CostProjection': true,
  '12-YourName': true,
  '13-PersonalizedGreeting': false,  // After name entry - personalized greeting starts
  '13.5-TransitionToPersonal': false,
  '14-WhenStarted': true,
  '15-QuitMotive': true,
  '16-QuittingHard': true,
  '17-But': true,
  '18-Effectiveness': true,
  '19-TriedBefore': true,
  '20-MostDifficult': true,
  '21-HardestPart': true,
  '22-ObjectionHandling': true,
  '23-MotivationTieIn': true,
  '24-WellDone': false,          // Section complete - all questions answered
  '25-PeopleWhoMakeIt': true,
  '27-InFact': true,
  '28-PeopleLikeYou': true,
  '29-GetYourPlan': true,
  '30-Calculating': false,       // Loading screen
  '31-Results': false,           // Results section starts - no going back to change answers
  '34-Wow': true,
  '35-BrainDependent': true,
  '36-CanBeReversed': true,
  '37-ShowYouHow': true,
  '38-Roadmap': true,
  '40-ProvenScience': true,
  '41-RankProjection': true,
  '42-Testimonials': true,
  '43-ForThisToWork': true,
  '44-TakesCommitment': true,
  '45-Remember': true,
  '46-GoalsMeanNothing': true,
  '48-TimeToVow': true,
  '49-TheVow': false,            // Vow signing - commitment point
  '50-Paywall': false,           // Paywall - no going back after payment
  '51-WelcomeDayOne': false,     // Post-payment
  '52-Login': false,             // Post-payment
  '53-ReturningUserLogin': false, // Has its own back button
  'COMPLETE': false,
};

export const OnboardingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentPhase, setCurrentPhase] = useState<OnboardingPhase>('01-Welcome');
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({});
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [buttonAppearDelay, setButtonAppearDelay] = useState(0);
  const [buttonText, setButtonText] = useState('Continue');
  const [typingComplete, setTypingComplete] = useState(true);

  const currentPhaseRef = React.useRef(currentPhase);
  React.useEffect(() => {
    currentPhaseRef.current = currentPhase;
  }, [currentPhase]);

  useEffect(() => {
    loadOnboardingState();
  }, []);

  const loadOnboardingState = async () => {
    try {
      const [savedPhase, savedData, savedComplete] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.CURRENT_PHASE),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DATA),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETE),
      ]);

      if (savedPhase) {
        setCurrentPhase(savedPhase as OnboardingPhase);
      } else {
        mixpanelService.trackOnboardingStarted();
      }

      if (savedData) {
        setOnboardingData(JSON.parse(savedData));
      }

      if (savedComplete === 'true') {
        setIsOnboardingComplete(true);
      }
    } catch (error) {
      console.error('Error loading onboarding state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const goToPhase = async (phase: OnboardingPhase, skipTracking = false) => {
    const completedPhase = currentPhaseRef.current;

    setCurrentPhase(phase);
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_PHASE, phase);

    // Skip tracking and sync when navigating backward
    if (skipTracking) {
      return;
    }

    if (phase !== 'COMPLETE') {
      syncAnonymousOnboarding(completedPhase, onboardingData as Record<string, unknown>).catch(() => {});
    }

    const stepNumber = PHASE_FLOW.indexOf(completedPhase) + 1;
    const phaseNumber = completedPhase.split('-')[0];
    mixpanelService.trackOnboardingPhaseCompleted(completedPhase, {
      section: phaseNumber,
      sectionName: PHASE_NAMES[completedPhase],
      stepNumber,
      phaseName: PHASE_NAMES[completedPhase],
    });

    if (phase === 'COMPLETE') {
      setIsOnboardingComplete(true);
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
      appsFlyerService.trackOnboardingComplete();
      tiktokService.trackOnboardingComplete();
      mixpanelService.trackOnboardingCompleted();
    }
  };

  const nextPhase = async () => {
    const currentIndex = PHASE_FLOW.indexOf(currentPhase);

    // Special handling for conditional flow (Phase 8: Quit History)
    // If user hasn't tried before: skip MostDifficult, show HardestPart
    if (currentPhase === '19-TriedBefore' && !onboardingData.triedBefore) {
      await goToPhase('21-HardestPart');
      return;
    }

    // If user has tried before: after MostDifficult, skip HardestPart
    if (currentPhase === '20-MostDifficult' && onboardingData.triedBefore) {
      await goToPhase('22-ObjectionHandling');
      return;
    }

    if (currentIndex < PHASE_FLOW.length - 1) {
      const nextPhaseValue = PHASE_FLOW[currentIndex + 1];
      await goToPhase(nextPhaseValue);
    }
  };

  const previousPhase = async () => {
    if (!BACK_NAVIGATION_ALLOWED[currentPhase]) {
      return;
    }

    // Special handling for conditional flow (Phase 8: Quit History) when going back
    // If user hasn't tried before: from HardestPart go back to TriedBefore (skip MostDifficult)
    if (currentPhase === '21-HardestPart' && !onboardingData.triedBefore) {
      await goToPhase('19-TriedBefore', true);
      return;
    }

    // If user has tried before: from ObjectionHandling go back to MostDifficult (skip HardestPart)
    if (currentPhase === '22-ObjectionHandling' && onboardingData.triedBefore) {
      await goToPhase('20-MostDifficult', true);
      return;
    }

    const currentIndex = PHASE_FLOW.indexOf(currentPhase);
    if (currentIndex > 0) {
      const prevPhase = PHASE_FLOW[currentIndex - 1];
      await goToPhase(prevPhase, true); // Skip tracking when going back
    }
  };

  const updateData = async (data: Partial<OnboardingData>) => {
    const updatedData = { ...onboardingData, ...data };
    setOnboardingData(updatedData);
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DATA, JSON.stringify(updatedData));

    if (data.quitDate) {
      appsFlyerService.trackQuitDateSet(data.quitDate);
      tiktokService.trackQuitDateSet(data.quitDate);
      mixpanelService.trackQuitDateSet(data.quitDate);
    }
  };

  const resetOnboarding = async () => {
    setCurrentPhase('01-Welcome');
    setOnboardingData({});
    setIsOnboardingComplete(false);

    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_PHASE),
      AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDING_DATA),
      AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDING_COMPLETE),
    ]);
  };

  return (
    <OnboardingContext.Provider
      value={{
        currentPhase,
        onboardingData,
        isOnboardingComplete,
        buttonAppearDelay,
        buttonText,
        typingComplete,
        goToPhase,
        nextPhase,
        previousPhase,
        setButtonAppearDelay,
        setButtonText,
        setTypingComplete,
        updateData,
        resetOnboarding,
        isLoading,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};

// Helper to check if back button should be shown
export const canGoBack = (phase: OnboardingPhase): boolean => {
  return BACK_NAVIGATION_ALLOWED[phase] ?? false;
};

// Helper to calculate progress percentage
export const getProgressPercentage = (phase: OnboardingPhase): number => {
  const currentIndex = PHASE_FLOW.indexOf(phase);
  // Start progress after welcome screens (Phase 0)
  const progressStartIndex = PHASE_FLOW.indexOf('06-WhatToQuit');

  if (currentIndex < progressStartIndex) {
    return 0;
  }

  const progressPhaseCount = PHASE_FLOW.length - 1 - progressStartIndex;
  const phasesCompleted = currentIndex - progressStartIndex + 1;

  return (phasesCompleted / progressPhaseCount) * 100;
};

// Helper to determine if progress bar should be shown
export const shouldShowProgress = (phase: OnboardingPhase): boolean => {
  const currentIndex = PHASE_FLOW.indexOf(phase);
  const progressStartIndex = PHASE_FLOW.indexOf('06-WhatToQuit');

  // Hide progress during Entry Gate (Phase 0), Loading, and final screens
  if (currentIndex < progressStartIndex) return false;
  if (phase === '30-Calculating') return false;
  if (phase === '31-Results') return false; // Big reveal - cleaner without progress
  if (phase === '38-Roadmap') return false; // Visual roadmap - full attention
  if (phase === '41-RankProjection') return false; // Projection reveal
  if (phase === '42-Testimonials') return false; // Rate us page
  if (phase === '43-ForThisToWork') return false; // Commitment section start
  if (phase === '44-TakesCommitment') return false;
  if (phase === '45-Remember') return false;
  if (phase === '46-GoalsMeanNothing') return false;
  if (phase === '48-TimeToVow') return false;
  if (phase === '50-Paywall') return false;
  if (phase === '51-WelcomeDayOne') return false;
  if (phase === '52-Login') return false;
  if (phase === '53-ReturningUserLogin') return false;
  if (phase === 'COMPLETE') return false;

  return true;
};

// Helper to check if we're in a "loading" phase
export const isLoadingPhase = (phase: OnboardingPhase): boolean => {
  return phase === '30-Calculating';
};

// Export phase flow for external use
export { PHASE_FLOW, PHASE_NAMES };
