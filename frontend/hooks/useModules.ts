import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import { getModules, getLesson, completeLesson } from '@/lib/api';

export function useModules() {
  return useQuery({
    queryKey: queryKeys.modules.list(),
    queryFn: getModules,
  });
}

export function useLesson(moduleId: string, lessonId: string) {
  return useQuery({
    queryKey: queryKeys.modules.lesson(moduleId, lessonId),
    queryFn: () => getLesson(moduleId, lessonId),
    enabled: !!moduleId && !!lessonId,
  });
}

export function useCompleteLesson() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ moduleId, lessonId }: { moduleId: string; lessonId: string }) =>
      completeLesson(moduleId, lessonId),
    onSuccess: (_, { moduleId, lessonId }) => {
      // Invalidate modules list to refresh progress
      queryClient.invalidateQueries({ queryKey: queryKeys.modules.all });
      // Invalidate specific lesson
      queryClient.invalidateQueries({ queryKey: queryKeys.modules.lesson(moduleId, lessonId) });
    },
  });
}
