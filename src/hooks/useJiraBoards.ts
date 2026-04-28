import { useQuery } from '@tanstack/react-query';
import type { JiraBoard } from '@/types/jira';

interface BoardsResponse {
  boards: JiraBoard[];
  cached: boolean;
  error?: string;
  details?: string;
}

async function fetchBoardsApi(projectKey: string): Promise<BoardsResponse> {
  const params = new URLSearchParams();
  if (projectKey) {
    params.set('projectKey', projectKey);
  }

  const response = await fetch(`/api/jira/boards?${params.toString()}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.details || data.error || 'Failed to fetch boards');
  }

  return data;
}

export function useJiraBoards(projectKey: string | null) {
  const query = useQuery({
    queryKey: ['jira-boards', projectKey],
    queryFn: () => fetchBoardsApi(projectKey || ''),
    enabled: !!projectKey,
    staleTime: 60 * 60 * 1000, // 1 hour
    retry: 2,
  });

  return {
    boards: query.data?.boards || [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
