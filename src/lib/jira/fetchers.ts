import { getJiraClient } from './client';
import type { JiraProject, JiraBoard, JiraIssue, JiraUser, JiraPriority } from '@/types/jira';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function fetchProjects(): Promise<JiraProject[]> {
  const client = getJiraClient();
  const response = await client.get('/rest/api/3/project/search', {
    params: {
      maxResults: 100,
      orderBy: 'name',
    },
  });

  return response.data.values || [];
}

export async function fetchBoards(projectKey?: string): Promise<JiraBoard[]> {
  const client = getJiraClient();

  const params: Record<string, string | number> = {
    maxResults: 50,
  };

  if (projectKey) {
    params.projectKeyOrId = projectKey;
  }

  try {
    const response = await client.get('/rest/agile/1.0/board', { params });
    return response.data.values || [];
  } catch (error) {
    console.warn('Agile API not available or no boards found:', error);
    return [];
  }
}

export async function fetchBoardMembers(boardId: number): Promise<JiraUser[]> {
  const client = getJiraClient();

  try {
    const sprintsResponse = await client.get(`/rest/agile/1.0/board/${boardId}/sprint`, {
      params: { state: 'active,closed', maxResults: 5 },
    });

    const sprints = sprintsResponse.data.values || [];
    const memberMap = new Map<string, JiraUser>();

    for (const sprint of sprints.slice(0, 3)) {
      const issuesResponse = await client.get(`/rest/agile/1.0/sprint/${sprint.id}/issue`, {
        params: {
          maxResults: 100,
          fields: 'assignee',
        },
      });

      const issues = issuesResponse.data.issues || [];
      for (const issue of issues) {
        const assignee = issue.fields?.assignee;
        if (assignee && !memberMap.has(assignee.accountId)) {
          memberMap.set(assignee.accountId, assignee);
        }
      }

      await delay(100);
    }

    return Array.from(memberMap.values());
  } catch (error) {
    console.warn('Could not fetch board members:', error);
    return [];
  }
}

export async function fetchProjectMembers(projectKey: string): Promise<JiraUser[]> {
  const client = getJiraClient();

  try {
    const response = await client.get('/rest/api/3/user/assignable/search', {
      params: {
        project: projectKey,
        maxResults: 100,
      },
    });

    return response.data || [];
  } catch (error) {
    console.warn('Could not fetch project members:', error);
    return [];
  }
}

export async function fetchPriorities(): Promise<JiraPriority[]> {
  const client = getJiraClient();

  try {
    const response = await client.get('/rest/api/3/priority');
    return response.data || [];
  } catch (error) {
    console.warn('Could not fetch priorities:', error);
    return [];
  }
}

interface FetchIssuesResult {
  issues: JiraIssue[];
  total: number;
  warning?: string;
}

export async function fetchIssues(params: {
  jql: string;
  startAt?: number;
  maxResults?: number;
}): Promise<FetchIssuesResult> {
  const client = getJiraClient();
  const allIssues: JiraIssue[] = [];
  let startAt = params.startAt || 0;
  const maxResultsPerPage = Math.min(params.maxResults || 50, 100);
  const maxTotalIssues = 1000;
  let total = 0;
  let warning: string | undefined;

  const fields = [
    'summary',
    'assignee',
    'priority',
    'duedate',
    'resolutiondate',
    'status',
    'created',
    'updated',
    'labels',
    'issuetype',
    'timespent',
    'components',
    'customfield_10016',
  ].join(',');

  do {
    const response = await client.get('/rest/api/3/search', {
      params: {
        jql: params.jql,
        startAt,
        maxResults: maxResultsPerPage,
        fields,
      },
    });

    const data = response.data;
    total = data.total;
    const issues = data.issues || [];

    allIssues.push(...issues);
    startAt += issues.length;

    if (allIssues.length >= maxTotalIssues) {
      warning = `Query returned ${total} issues but only the first ${maxTotalIssues} were fetched to avoid performance issues.`;
      break;
    }

    if (issues.length < maxResultsPerPage) {
      break;
    }

    await delay(100);
  } while (startAt < total);

  return {
    issues: allIssues,
    total,
    warning,
  };
}

export async function fetchIssuesForBoard(params: {
  boardId: number;
  jql?: string;
  startAt?: number;
  maxResults?: number;
}): Promise<FetchIssuesResult> {
  const client = getJiraClient();
  const allIssues: JiraIssue[] = [];
  let startAt = params.startAt || 0;
  const maxResultsPerPage = Math.min(params.maxResults || 50, 100);
  const maxTotalIssues = 1000;
  let total = 0;
  let warning: string | undefined;

  const fields = [
    'summary',
    'assignee',
    'priority',
    'duedate',
    'resolutiondate',
    'status',
    'created',
    'updated',
    'labels',
    'issuetype',
    'timespent',
    'components',
    'customfield_10016',
  ].join(',');

  do {
    const queryParams: Record<string, string | number> = {
      startAt,
      maxResults: maxResultsPerPage,
      fields,
    };

    if (params.jql) {
      queryParams.jql = params.jql;
    }

    const response = await client.get(`/rest/agile/1.0/board/${params.boardId}/issue`, {
      params: queryParams,
    });

    const data = response.data;
    total = data.total || 0;
    const issues = data.issues || [];

    allIssues.push(...issues);
    startAt += issues.length;

    if (allIssues.length >= maxTotalIssues) {
      warning = `Query returned ${total} issues but only the first ${maxTotalIssues} were fetched to avoid performance issues.`;
      break;
    }

    if (issues.length < maxResultsPerPage) {
      break;
    }

    await delay(100);
  } while (startAt < total);

  return {
    issues: allIssues,
    total,
    warning,
  };
}

export async function testConnection(): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getJiraClient();
    await client.get('/rest/api/3/myself');
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: message };
  }
}
