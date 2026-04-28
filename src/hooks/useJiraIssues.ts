import { useQuery } from '@tanstack/react-query';
import type { ContributorStats, TeamSummary } from '@/types/processed';

interface IssuesResponse {
  contributors: ContributorStats[];
  teamSummary: TeamSummary;
  rawIssueCount: number;
  jqlUsed: string;
  jqlExplanation: string[];
  cached: boolean;
  generatedAt: string;
  warning?: string;
  error?: string;
  details?: string;
}

async function fetchIssuesApi(queryString: string): Promise<IssuesResponse> {
  const response = await fetch(`/api/jira/issues?${queryString}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.details || data.error || 'Failed to fetch issues');
  }

  return data;
}

export function useJiraIssues(
  queryString: string,
  enabled: boolean
) {
  const query = useQuery({
    queryKey: ['jira-issues', queryString],
    queryFn: () => fetchIssuesApi(queryString),
    enabled: enabled && queryString.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });

  return {
    contributors: query.data?.contributors || [],
    teamSummary: query.data?.teamSummary || null,
    jqlUsed: query.data?.jqlUsed || '',
    jqlExplanation: query.data?.jqlExplanation || [],
    rawIssueCount: query.data?.rawIssueCount || 0,
    warning: query.data?.warning,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
    generatedAt: query.data?.generatedAt,
    isCached: query.data?.cached || false,
  };
}
