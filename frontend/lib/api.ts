import { supabase } from './supabase';
import { Config } from '@/utils/env';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = Config.apiBaseUrl;
const DEVICE_ID_KEY = '@smokeless/device_id';

/**
 * Get or create a unique device ID for anonymous tracking
 */
export async function getDeviceId(): Promise<string> {
  let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);

  if (!deviceId) {
    // Generate a UUID v4
    deviceId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
}

/**
 * Get authentication token from Supabase session
 */
async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

/**
 * Fetch helper for authenticated requests
 */
async function authenticatedFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const authStart = Date.now();
  const token = await getAuthToken();
  const authTime = Date.now() - authStart;

  if (!token) {
    console.error('❌ Authentication error: No auth token found');
    throw new Error('Not authenticated');
  }

  if (authTime > 100) {
    console.log(`[${timestamp()}] [Auth] ⚠️ Token retrieval took ${authTime}ms for ${endpoint}`);
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers,
  };

  try {
    const fetchStart = Date.now();
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
    const fetchTime = Date.now() - fetchStart;

    if (fetchTime > 1000) {
      console.log(`[${timestamp()}] [Fetch] ⚠️ Slow request: ${endpoint} took ${fetchTime}ms`);
    }

    return response;
  } catch (error) {
    console.error('❌ Network error:', error);
    throw error;
  }
}

/**
 * Fetch helper for public requests (no auth)
 */
async function publicFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
}

// ==================== Onboarding AI API ====================

export interface AIQuestionOption {
  emoji: string;
  label: string;
}

export interface AIQuestion {
  id: string;
  question: string;
  inputType: 'single_select' | 'multi_select';
  options: AIQuestionOption[];
}

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  icon: 'lightbulb' | 'heart' | 'brain' | 'target' | 'shield';
}

export interface GenerateQuestionsParams {
  name: string;
  smokeType: string;
  amountPerDay: number;
  packetPrice?: number;
  age?: number;
  ageStarted?: number;
  triggers?: string[];
  runningFrom?: string[];
}

export interface GenerateInsightsParams {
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

// Timestamp helper for API logging
const timestamp = () => new Date().toISOString().split('T')[1].slice(0, 12);

// Fallback questions for when API fails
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

/**
 * Generate a SINGLE AI question (for parallel calls)
 * Public endpoint - no auth required
 */
export async function generateAIQuestion(
  params: GenerateQuestionsParams,
  questionIndex: 1 | 2 | 3
): Promise<{ question: AIQuestion; questionIndex: number }> {
  const fetchStartTime = Date.now();
  console.log(`[${timestamp()}] [API] 🌐 Sending request for Q${questionIndex}`);

  try {
    const response = await publicFetch('/onboarding/ai/generate-question', {
      method: 'POST',
      body: JSON.stringify({ ...params, questionIndex }),
    });

    const fetchElapsed = Date.now() - fetchStartTime;

    if (!response.ok) {
      console.warn(`[${timestamp()}] [API] ❌ Q${questionIndex} failed after ${fetchElapsed}ms`);
      throw new Error(`Failed to generate question ${questionIndex}`);
    }

    const data = await response.json();
    console.log(`[${timestamp()}] [API] ✅ Q${questionIndex} received in ${fetchElapsed}ms`);
    return data;
  } catch (error) {
    console.warn(`[${timestamp()}] [API] ❌ Q${questionIndex} error, using fallback`);
    return { question: FALLBACK_QUESTIONS[questionIndex - 1], questionIndex };
  }
}

/**
 * Generate all 3 AI questions in PARALLEL
 * Returns questions in order regardless of which finishes first
 */
export async function generateAIQuestionsParallel(
  params: GenerateQuestionsParams
): Promise<{ questions: AIQuestion[] }> {
  const startTime = Date.now();
  console.log(`[${timestamp()}] [API] 🚀 Starting 3 parallel question requests`);

  try {
    // Fire all 3 requests in parallel
    const [result1, result2, result3] = await Promise.all([
      generateAIQuestion(params, 1),
      generateAIQuestion(params, 2),
      generateAIQuestion(params, 3),
    ]);

    const totalElapsed = Date.now() - startTime;
    console.log(`[${timestamp()}] [API] ✅ All 3 questions received in ${totalElapsed}ms (parallel)`);

    // Return in order (1, 2, 3) regardless of which finished first
    return {
      questions: [result1.question, result2.question, result3.question],
    };
  } catch (error) {
    console.warn(`[${timestamp()}] [API] ❌ Parallel generation failed, using fallbacks`);
    return { questions: FALLBACK_QUESTIONS };
  }
}

/**
 * Generate personalized AI questions based on user profile
 * Public endpoint - no auth required
 * LEGACY - uses single call for all 3 questions
 */
export async function generateAIQuestions(
  params: GenerateQuestionsParams
): Promise<{ questions: AIQuestion[] }> {
  // Use the new parallel approach
  return generateAIQuestionsParallel(params);
}

/**
 * Generate personalized AI insights based on user profile and answers
 * Public endpoint - no auth required
 */
export async function generateAIInsights(
  params: GenerateInsightsParams
): Promise<{ insights: AIInsight[] }> {
  try {
    const response = await publicFetch('/onboarding/ai/generate-insights', {
      method: 'POST',
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      console.warn('[AI Insights] Failed to generate:', response.status);
      throw new Error('Failed to generate insights');
    }

    return response.json();
  } catch (error) {
    console.warn('[AI Insights] Error:', error);
    // Return fallback insights on error
    return {
      insights: [
        {
          id: 'fallback_i1',
          title: 'Pattern Recognition',
          description: 'Your triggers follow a common pattern that 73% of successful quitters have overcome.',
          icon: 'brain',
        },
        {
          id: 'fallback_i2',
          title: 'Ready for Change',
          description: 'The self-awareness you\'ve shown puts you ahead of most people starting their quit journey.',
          icon: 'lightbulb',
        },
      ],
    };
  }
}

// ==================== Anonymous Onboarding API ====================

/**
 * Sync onboarding data for anonymous users (no auth required)
 * Called after every phase completion
 */
export async function syncAnonymousOnboarding(
  phase: string,
  responses: Record<string, unknown> = {}
): Promise<void> {
  try {
    const deviceId = await getDeviceId();

    const response = await publicFetch('/user/onboarding/anonymous', {
      method: 'POST',
      body: JSON.stringify({
        deviceId,
        phase,
        ...responses,
      }),
    });

    if (!response.ok) {
      console.warn('[AnonymousOnboarding] Failed to sync:', response.status);
    }
  } catch (error) {
    // Silently fail for anonymous sync - don't block the user experience
    console.warn('[AnonymousOnboarding] Error syncing:', error);
  }
}

// ==================== User API ====================

/**
 * Get user profile
 */
export async function getProfile() {
  const response = await authenticatedFetch('/user/profile');

  if (!response.ok) {
    throw new Error('Failed to fetch profile');
  }

  return response.json();
}

/**
 * Get onboarding data
 */
export async function getOnboardingData() {
  const response = await authenticatedFetch('/user/onboarding');

  if (!response.ok) {
    throw new Error('Failed to fetch onboarding data');
  }

  return response.json();
}

/**
 * Update onboarding data
 */
export async function updateOnboardingData(data: any) {
  const response = await authenticatedFetch('/user/onboarding', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update onboarding data');
  }

  return response.json();
}

// ==================== Timer API ====================

/**
 * Start smokeless timer
 */
export async function startTimer(data: {
  quitDate: string;
  cigarettesPerDay?: number;
  costPerPack?: number;
  cigarettesPerPack?: number;
}) {
  const response = await authenticatedFetch('/timer/start', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to start timer');
  }

  return response.json();
}

/**
 * Get timer stats
 */
export async function getTimerStats() {
  const response = await authenticatedFetch('/timer/stats');

  if (!response.ok) {
    throw new Error('Failed to fetch timer stats');
  }

  return response.json();
}

/**
 * Update timer settings
 */
export async function updateTimerSettings(data: {
  cigarettesPerDay?: number;
  costPerPack?: number;
  cigarettesPerPack?: number;
}) {
  const response = await authenticatedFetch('/timer/settings', {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update timer settings');
  }

  return response.json();
}

// ==================== Check-in API ====================

/**
 * Create daily check-in
 */
export async function createCheckIn(data: {
  mood: string;
  cravings?: number;
  activities?: string[];
  notes?: string;
}) {
  const response = await authenticatedFetch('/checkin', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create check-in');
  }

  return response.json();
}

/**
 * Get check-ins list
 */
export async function getCheckIns(limit = 30, offset = 0) {
  const response = await authenticatedFetch(`/checkin?limit=${limit}&offset=${offset}`);

  if (!response.ok) {
    throw new Error('Failed to fetch check-ins');
  }

  return response.json();
}

/**
 * Get today's check-in
 */
export async function getTodayCheckIn() {
  const response = await authenticatedFetch('/checkin/today');

  if (!response.ok) {
    throw new Error('Failed to fetch today\'s check-in');
  }

  return response.json();
}

/**
 * Get check-in stats
 */
export async function getCheckInStats() {
  const response = await authenticatedFetch('/checkin/stats');

  if (!response.ok) {
    throw new Error('Failed to fetch check-in stats');
  }

  return response.json();
}

// ==================== Craving API ====================

/**
 * Log a craving
 */
export async function logCraving(data: {
  intensity?: number;
  trigger?: string;
  location?: string;
  emotion?: string;
  coping?: string[];
  panicFlowUsed?: boolean;
  overcome?: boolean;
  notes?: string;
}) {
  const response = await authenticatedFetch('/craving', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to log craving');
  }

  return response.json();
}

/**
 * Get cravings list
 */
export async function getCravings(limit = 50, offset = 0) {
  const response = await authenticatedFetch(`/craving?limit=${limit}&offset=${offset}`);

  if (!response.ok) {
    throw new Error('Failed to fetch cravings');
  }

  return response.json();
}

/**
 * Get craving stats
 */
export async function getCravingStats() {
  const response = await authenticatedFetch('/craving/stats');

  if (!response.ok) {
    throw new Error('Failed to fetch craving stats');
  }

  return response.json();
}

/**
 * Update craving log
 */
export async function updateCraving(id: string, data: any) {
  const response = await authenticatedFetch(`/craving/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update craving');
  }

  return response.json();
}

// ==================== Modules API ====================

export interface Slide {
  index: number;
  headline: string;
  body: string;
  options?: string[];
}

export interface LessonSummary {
  id: string;
  title: string;
  subheading: string;
  order: number;
  completed: boolean;
  completedAt: string | null;
}

export interface ModuleWithProgress {
  id: string;
  name: string;
  timing: string;
  icon: string;
  color: string;
  order: number;
  lessons: LessonSummary[];
  completedLessons: number;
  totalLessons: number;
  isComplete: boolean;
}

export interface LessonDetail {
  id: string;
  title: string;
  subheading: string;
  slides: Slide[];
  order: number;
  completed: boolean;
  completedAt: string | null;
  module: {
    id: string;
    name: string;
  };
}

/**
 * Get all modules with lessons and progress
 */
export async function getModules(): Promise<{
  modules: ModuleWithProgress[];
  preparationComplete: boolean;
}> {
  const response = await authenticatedFetch('/modules');

  if (!response.ok) {
    throw new Error('Failed to fetch modules');
  }

  return response.json();
}

/**
 * Get lesson detail with slides
 */
export async function getLesson(moduleId: string, lessonId: string): Promise<{ lesson: LessonDetail }> {
  const response = await authenticatedFetch(`/modules/${moduleId}/lessons/${lessonId}`);

  if (!response.ok) {
    throw new Error('Failed to fetch lesson');
  }

  return response.json();
}

/**
 * Mark lesson as complete
 */
export async function completeLesson(moduleId: string, lessonId: string) {
  const response = await authenticatedFetch(`/modules/${moduleId}/lessons/${lessonId}/complete`, {
    method: 'POST',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to complete lesson');
  }

  return response.json();
}

// ==================== Therapist API ====================

export interface TherapistMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

/**
 * Get today's therapist messages
 */
export async function getTherapistMessages(): Promise<{ messages: TherapistMessage[] }> {
  const response = await authenticatedFetch('/therapist/messages');

  if (!response.ok) {
    throw new Error('Failed to fetch therapist messages');
  }

  return response.json();
}

/**
 * Send message to therapist and get AI response
 */
export async function sendTherapistMessage(message: string): Promise<{
  userMessage: TherapistMessage;
  aiMessage: TherapistMessage;
}> {
  console.log('📤 Sending therapist message:', { message, apiUrl: `${API_BASE_URL}/therapist/chat` });

  const response = await authenticatedFetch('/therapist/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });

  console.log('📥 Response status:', response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ API Error:', { status: response.status, error: errorText });
    throw new Error(`Failed to send message: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  console.log('✅ Response data received');
  return data;
}

// ==================== Relapse API ====================

export interface RelapseData {
  timingAgo: string | null;
  reason: string | null;
  askedForHelp: boolean;
  cigaretteCount?: number;
}

/**
 * Log a relapse
 */
export async function logRelapse(data: {
  notes?: string;
  relapseData?: RelapseData;
}) {
  const response = await authenticatedFetch('/timer/relapse', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to log relapse');
  }

  return response.json();
}

// ==================== Community API ====================

export interface CommunityUser {
  id: string;
  username: string;
  profilePictureUrl?: string | null;
}

export interface CommunityPost {
  id: string;
  content: string;
  createdAt: string;
  user: CommunityUser;
  daysSmokeFree: number;
  likeCount: number;
  hasLiked: boolean;
  replyCount: number;
}

export interface CommunityReply {
  id: string;
  content: string;
  createdAt: string;
  user: CommunityUser;
  daysSmokeFree: number;
  likeCount: number;
  hasLiked: boolean;
}

/**
 * Get community posts
 */
export async function getCommunityPosts(limit = 20, offset = 0): Promise<{
  posts: CommunityPost[];
  total: number;
}> {
  const startTime = Date.now();
  console.log(`[${timestamp()}] [PostsList] 🚀 Starting fetch for posts`);

  const response = await authenticatedFetch(`/community/posts?limit=${limit}&offset=${offset}`);
  const fetchTime = Date.now() - startTime;
  console.log(`[${timestamp()}] [PostsList] 📡 Network response received in ${fetchTime}ms (status: ${response.status})`);

  if (!response.ok) {
    throw new Error('Failed to fetch posts');
  }

  const parseStart = Date.now();
  const data = await response.json();
  const parseTime = Date.now() - parseStart;
  const totalTime = Date.now() - startTime;
  console.log(`[${timestamp()}] [PostsList] ✅ JSON parsed in ${parseTime}ms | Total: ${totalTime}ms | Posts: ${data.posts?.length}`);

  return data;
}

/**
 * Get single post with replies
 */
export async function getCommunityPost(postId: string): Promise<{
  post: CommunityPost;
  replies: CommunityReply[];
}> {
  const startTime = Date.now();
  console.log(`[${timestamp()}] [PostDetail] 🚀 Starting fetch for post ${postId}`);

  const response = await authenticatedFetch(`/community/posts/${postId}`);
  const fetchTime = Date.now() - startTime;
  console.log(`[${timestamp()}] [PostDetail] 📡 Network response received in ${fetchTime}ms (status: ${response.status})`);

  if (!response.ok) {
    throw new Error('Failed to fetch post');
  }

  const parseStart = Date.now();
  const data = await response.json();
  const parseTime = Date.now() - parseStart;
  const totalTime = Date.now() - startTime;
  console.log(`[${timestamp()}] [PostDetail] ✅ JSON parsed in ${parseTime}ms | Total: ${totalTime}ms`);

  return data;
}

/**
 * Create a post
 */
export async function createCommunityPost(content: string): Promise<{ post: CommunityPost }> {
  const response = await authenticatedFetch('/community/posts', {
    method: 'POST',
    body: JSON.stringify({ content }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to create post');
  }

  return response.json();
}

/**
 * Create a reply
 */
export async function createCommunityReply(postId: string, content: string): Promise<{ reply: CommunityReply }> {
  const response = await authenticatedFetch(`/community/posts/${postId}/replies`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to create reply');
  }

  return response.json();
}

/**
 * Toggle post like
 */
export async function togglePostLike(postId: string): Promise<{ liked: boolean }> {
  const response = await authenticatedFetch(`/community/posts/${postId}/like`, {
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error('Failed to toggle like');
  }

  return response.json();
}

/**
 * Toggle reply like
 */
export async function toggleReplyLike(replyId: string): Promise<{ liked: boolean }> {
  const response = await authenticatedFetch(`/community/replies/${replyId}/like`, {
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error('Failed to toggle like');
  }

  return response.json();
}

export interface UserProfile {
  user: CommunityUser;
  daysSmokeFree: number;
  quitDate: string;
}

/**
 * Get user profile
 */
export async function getUserProfile(userId: string): Promise<UserProfile> {
  const response = await authenticatedFetch(`/community/users/${userId}`);

  if (!response.ok) {
    throw new Error('Failed to fetch user profile');
  }

  return response.json();
}

// ==================== Profile Picture API ====================

/**
 * Upload profile picture to Supabase storage
 */
export async function uploadProfilePicture(uri: string): Promise<{ url: string }> {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    throw new Error('Not authenticated');
  }

  const userId = session.user.id;

  // Extract file extension from URI
  const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${userId}/profile-${Date.now()}.${fileExt}`;

  // Read the file as ArrayBuffer
  const response = await fetch(uri);
  const arrayBuffer = await response.arrayBuffer();

  // Determine content type
  const contentType = `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`;

  // Upload to Supabase storage using ArrayBuffer
  console.log('Uploading to Supabase:', fileName, contentType);
  const { data, error } = await supabase.storage
    .from('profile-pictures')
    .upload(fileName, arrayBuffer, {
      contentType: contentType,
      upsert: true,
    });

  if (error) {
    console.error('Supabase upload error:', error);
    throw new Error(`Failed to upload profile picture: ${error.message}`);
  }

  console.log('Upload successful, data:', data);

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('profile-pictures')
    .getPublicUrl(data.path);

  console.log('Public URL:', publicUrl);

  // Update user profile via backend API
  const updateResponse = await authenticatedFetch('/user/profile-picture', {
    method: 'PUT',
    body: JSON.stringify({ url: publicUrl }),
  });

  if (!updateResponse.ok) {
    const errorData = await updateResponse.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to update profile picture URL');
  }

  console.log('Profile picture URL updated successfully via API');

  return { url: publicUrl };
}

/**
 * Delete profile picture
 */
export async function deleteProfilePicture(): Promise<void> {
  const response = await authenticatedFetch('/user/profile-picture', {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete profile picture');
  }
}

/**
 * Delete user account and all associated data
 */
export async function deleteAccount(): Promise<{ success: boolean; message: string }> {
  const response = await authenticatedFetch('/user/account', {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to delete account');
  }

  return response.json();
}
