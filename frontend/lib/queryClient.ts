import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,        // Data fresh for 5 minutes
      gcTime: 10 * 60 * 1000,          // Cache for 10 minutes (formerly cacheTime)
      retry: 2,                         // Retry failed requests twice
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: true,       // Refetch when app comes to foreground
      refetchOnReconnect: true,         // Refetch when network reconnects
      refetchOnMount: false,            // Don't refetch on component mount if data is fresh
    },
    mutations: {
      retry: 1,
    },
  },
});

// Persist query cache to AsyncStorage
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  throttleTime: 1000, // Throttle writes to 1 second
});
