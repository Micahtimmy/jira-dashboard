import { useQuery } from '@tanstack/react-query';
import type { JiraUser } from '@/types/jira';

interface MembersResponse {
  members: JiraUser[];
  cached: boolean;
  error?: string;
  details?: string;
}

async function fetchMembersApi(params: {
  projectKey?: string;
  boardId?: number;
}): Promise<MembersResponse> {
  const searchParams = new URLSearchParams();

  if (params.projectKey) {
    searchParams.set('projectKey', params.projectKey);
  }
  if (params.boardId) {
    searchParams.set('boardId', params.boardId.toString());
  }

  const response = await fetch(`/api/jira/members?${searchParams.toString()}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.details || data.error || 'Failed to fetch members');
  }

  return data;
}

export function useJiraMembers(projectKey: string | null, boardId: number | null) {
  const query = useQuery({
    queryKey: ['jira-members', projectKey, boardId],
    queryFn: () => fetchMembersApi({
      projectKey: projectKey || undefined,
      boardId: boardId || undefined,
    }),
    enabled: !!(projectKey || boardId),
    staleTime: 60 * 60 * 1000, // 1 hour
    retry: 2,
  });

  return {
    members: query.data?.members || [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
