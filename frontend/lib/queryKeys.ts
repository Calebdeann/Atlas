/**
 * Centralized query key definitions for type-safe cache management
 */
export const queryKeys = {
  // User-related queries
  user: {
    all: ['user'] as const,
    profile: () => [...queryKeys.user.all, 'profile'] as const,
    onboarding: () => [...queryKeys.user.all, 'onboarding'] as const,
  },

  // Timer queries
  timer: {
    all: ['timer'] as const,
    stats: () => [...queryKeys.timer.all, 'stats'] as const,
  },

  // Check-in queries
  checkin: {
    all: ['checkin'] as const,
    list: (filters?: Record<string, any>) => [...queryKeys.checkin.all, 'list', filters] as const,
    today: () => [...queryKeys.checkin.all, 'today'] as const,
    stats: () => [...queryKeys.checkin.all, 'stats'] as const,
  },

  // Craving queries
  craving: {
    all: ['craving'] as const,
    list: (filters?: Record<string, any>) => [...queryKeys.craving.all, 'list', filters] as const,
    stats: () => [...queryKeys.craving.all, 'stats'] as const,
  },

  // Modules queries
  modules: {
    all: ['modules'] as const,
    list: () => [...queryKeys.modules.all, 'list'] as const,
    lesson: (moduleId: string, lessonId: string) => [...queryKeys.modules.all, 'lesson', moduleId, lessonId] as const,
  },
};
