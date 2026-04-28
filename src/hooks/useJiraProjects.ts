import { useQuery } from '@tanstack/react-query';
import type { JiraProject } from '@/types/jira';

interface ProjectsResponse {
  projects: JiraProject[];
  cached: boolean;
  error?: string;
  details?: string;
}

async function fetchProjectsApi(): Promise<ProjectsResponse> {
  const response = await fetch('/api/jira/projects');
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.details || data.error || 'Failed to fetch projects');
  }

  return data;
}

export function useJiraProjects() {
  const query = useQuery({
    queryKey: ['jira-projects'],
    queryFn: fetchProjectsApi,
    staleTime: 60 * 60 * 1000, // 1 hour
    retry: 2,
  });

  return {
    projects: query.data?.projects || [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
