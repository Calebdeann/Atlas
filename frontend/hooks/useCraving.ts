import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { logCraving, getCravings, getCravingStats, updateCraving } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

/**
 * Hook to fetch cravings
 */
export function useCravings(limit = 50, offset = 0) {
  return useQuery({
    queryKey: queryKeys.craving.list({ limit, offset }),
    queryFn: () => getCravings(limit, offset),
  });
}

/**
 * Hook to fetch craving stats
 */
export function useCravingStats() {
  return useQuery({
    queryKey: queryKeys.craving.stats(),
    queryFn: getCravingStats,
  });
}

/**
 * Hook to log craving
 */
export function useLogCraving() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logCraving,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.craving.all });
    },
  });
}

/**
 * Hook to update craving
 */
export function useUpdateCraving() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateCraving(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.craving.all });
    },
  });
}
