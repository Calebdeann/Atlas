import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, getOnboardingData, updateOnboardingData } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

/**
 * Hook to fetch user profile
 */
export function useProfile() {
  return useQuery({
    queryKey: queryKeys.user.profile(),
    queryFn: getProfile,
  });
}

/**
 * Hook to fetch onboarding data
 */
export function useOnboardingData() {
  return useQuery({
    queryKey: queryKeys.user.onboarding(),
    queryFn: getOnboardingData,
  });
}

/**
 * Hook to update onboarding data
 */
export function useUpdateOnboardingData() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateOnboardingData,
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.user.onboarding() });
    },
  });
}
