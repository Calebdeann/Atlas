import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { startTimer, getTimerStats, updateTimerSettings } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

/**
 * Hook to fetch timer stats
 */
export function useTimerStats() {
  return useQuery({
    queryKey: queryKeys.timer.stats(),
    queryFn: getTimerStats,
    refetchInterval: 60000, // Refetch every minute
  });
}

/**
 * Hook to start timer
 */
export function useStartTimer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: startTimer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.timer.stats() });
    },
  });
}

/**
 * Hook to update timer settings
 */
export function useUpdateTimerSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTimerSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.timer.stats() });
    },
  });
}
