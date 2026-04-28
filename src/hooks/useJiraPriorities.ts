import { useQuery } from '@tanstack/react-query';
import type { JiraPriority } from '@/types/jira';

interface PrioritiesResponse {
  priorities: JiraPriority[];
  cached: boolean;
  error?: string;
  details?: string;
}

async function fetchPrioritiesApi(): Promise<PrioritiesResponse> {
  const response = await fetch('/api/jira/priorities');
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.details || data.error || 'Failed to fetch priorities');
  }

  return data;
}

export function useJiraPriorities() {
  const query = useQuery({
    queryKey: ['jira-priorities'],
    queryFn: fetchPrioritiesApi,
    staleTime: 60 * 60 * 1000, // 1 hour
    retry: 2,
  });

  return {
    priorities: query.data?.priorities || [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
