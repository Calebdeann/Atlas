import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createCheckIn, getCheckIns, getTodayCheckIn, getCheckInStats } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

/**
 * Hook to fetch check-ins
 */
export function useCheckIns(limit = 30, offset = 0) {
  return useQuery({
    queryKey: queryKeys.checkin.list({ limit, offset }),
    queryFn: () => getCheckIns(limit, offset),
  });
}

/**
 * Hook to fetch today's check-in
 */
export function useTodayCheckIn() {
  return useQuery({
    queryKey: queryKeys.checkin.today(),
    queryFn: getTodayCheckIn,
  });
}

/**
 * Hook to fetch check-in stats
 */
export function useCheckInStats() {
  return useQuery({
    queryKey: queryKeys.checkin.stats(),
    queryFn: getCheckInStats,
  });
}

/**
 * Hook to create check-in
 */
export function useCreateCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCheckIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.checkin.all });
    },
  });
}
