import { NextRequest, NextResponse } from 'next/server';
import { fetchIssues, fetchIssuesForBoard, fetchPriorities } from '@/lib/jira/fetchers';
import { isJiraConfigured } from '@/lib/jira/client';
import { buildJQL, buildJQLForBoard, buildJQLExplainer } from '@/lib/jira/jql-builder';
import { processIssues } from '@/lib/processing/aggregate';
import { getCached, setCached, getCacheKey, TTL } from '@/lib/cache/server-cache';
import { FilterParamsSchema } from '@/schemas/filter-params.schema';
import { JiraPaginatedIssueResponseSchema } from '@/schemas/jira-issue.schema';
import { DEMO_PRIORITIES, DEMO_MODE_ENABLED, generateDemoIssues } from '@/lib/demo/mock-data';
import type { FilterState } from '@/types/filters';
import type { AppliedFilters, ContributorStats, TeamSummary } from '@/types/processed';
import type { JiraIssue, JiraPriority } from '@/types/jira';

function serializeForJSON(contributors: ContributorStats[], teamSummary: TeamSummary) {
  const serializedContributors = contributors.map(c => ({
    ...c,
    issues: c.issues.map(issue => ({
      ...issue,
      dueDate: issue.dueDate ? issue.dueDate.toISOString() : null,
      resolutionDate: issue.resolutionDate ? issue.resolutionDate.toISOString() : null,
    })),
  }));

  const serializedTeamSummary = {
    ...teamSummary,
    generatedAt: teamSummary.generatedAt.toISOString(),
  };

  return { contributors: serializedContributors, teamSummary: serializedTeamSummary };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rawParams = {
      projectKey: searchParams.get('projectKey') || '',
      dateFrom: searchParams.get('dateFrom') || '',
      dateTo: searchParams.get('dateTo') || '',
      priorities: searchParams.get('priorities') || '',
      boardId: searchParams.get('boardId') || undefined,
      boardName: searchParams.get('boardName') || undefined,
      assigneeFilter: searchParams.get('assigneeFilter') || '',
      startAt: searchParams.get('startAt') || '0',
      maxResults: searchParams.get('maxResults') || '50',
    };

    const validated = FilterParamsSchema.safeParse(rawParams);

    if (!validated.success) {
      return NextResponse.json(
        {
          error: 'Invalid parameters',
          details: validated.error.errors,
        },
        { status: 400 }
      );
    }

    const params = validated.data;

    const filterState: FilterState = {
      projectKey: params.projectKey,
      projectName: searchParams.get('projectName') || params.projectKey,
      boardId: params.boardId || null,
      boardName: rawParams.boardName || null,
      dateFrom: new Date(params.dateFrom),
      dateTo: new Date(params.dateTo),
      priorities: params.priorities ? params.priorities.split(',').filter(Boolean) : [],
      assigneeFilter: params.assigneeFilter ? params.assigneeFilter.split(',').filter(Boolean) : [],
    };

    const jql = params.boardId
      ? buildJQLForBoard(params.boardId, filterState)
      : buildJQL(filterState);

    const jqlExplanation = buildJQLExplainer(filterState);

    // Demo mode - generate mock data
    if (DEMO_MODE_ENABLED || !isJiraConfigured()) {
      const demoIssues = generateDemoIssues(
        params.projectKey,
        filterState.dateFrom!,
        filterState.dateTo!,
        filterState.priorities,
        params.boardId
      );

      const appliedFilters: AppliedFilters = {
        projectKey: filterState.projectKey || '',
        projectName: filterState.projectName || '',
        boardId: filterState.boardId || undefined,
        boardName: filterState.boardName || undefined,
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        priorities: filterState.priorities,
      };

      const { contributors, teamSummary } = processIssues(
        demoIssues,
        appliedFilters,
        DEMO_PRIORITIES
      );

      const serialized = serializeForJSON(contributors, teamSummary);

      return NextResponse.json({
        contributors: serialized.contributors,
        teamSummary: serialized.teamSummary,
        rawIssueCount: demoIssues.length,
        jqlUsed: jql,
        jqlExplanation: [...jqlExplanation, '⚠️ DEMO MODE: Using simulated data'],
        cached: false,
        generatedAt: new Date().toISOString(),
        demo: true,
      });
    }

    const cacheKey = getCacheKey('issues', {
      jql,
      boardId: params.boardId,
    });

    interface CachedData {
      contributors: ReturnType<typeof serializeForJSON>['contributors'];
      teamSummary: ReturnType<typeof serializeForJSON>['teamSummary'];
      rawIssueCount: number;
      warning?: string;
    }

    const cachedData = getCached<CachedData>(cacheKey);

    if (cachedData) {
      return NextResponse.json({
        contributors: cachedData.contributors,
        teamSummary: cachedData.teamSummary,
        rawIssueCount: cachedData.rawIssueCount,
        jqlUsed: jql,
        jqlExplanation,
        cached: true,
        generatedAt: new Date().toISOString(),
        warning: cachedData.warning,
      });
    }

    let fetchResult: { issues: JiraIssue[]; total: number; warning?: string };

    if (params.boardId) {
      fetchResult = await fetchIssuesForBoard({
        boardId: params.boardId,
        jql,
        maxResults: params.maxResults,
      });
    } else {
      fetchResult = await fetchIssues({
        jql,
        startAt: params.startAt,
        maxResults: params.maxResults,
      });
    }

    const { issues: rawIssues, warning } = fetchResult;

    const validationResult = JiraPaginatedIssueResponseSchema.safeParse({
      startAt: 0,
      maxResults: rawIssues.length,
      total: rawIssues.length,
      issues: rawIssues,
    });

    if (!validationResult.success) {
      console.warn('Issue validation warnings:', validationResult.error.errors);
    }

    let priorities: JiraPriority[] = [];
    try {
      priorities = await fetchPriorities();
    } catch (e) {
      console.warn('Could not fetch priorities, using defaults');
    }

    const appliedFilters: AppliedFilters = {
      projectKey: filterState.projectKey || '',
      projectName: filterState.projectName || '',
      boardId: filterState.boardId || undefined,
      boardName: filterState.boardName || undefined,
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      priorities: filterState.priorities,
    };

    const { contributors, teamSummary } = processIssues(
      rawIssues,
      appliedFilters,
      priorities
    );

    const serialized = serializeForJSON(contributors, teamSummary);

    setCached(cacheKey, {
      contributors: serialized.contributors,
      teamSummary: serialized.teamSummary,
      rawIssueCount: rawIssues.length,
      warning,
    }, TTL.ISSUES);

    return NextResponse.json({
      contributors: serialized.contributors,
      teamSummary: serialized.teamSummary,
      rawIssueCount: rawIssues.length,
      jqlUsed: jql,
      jqlExplanation,
      cached: false,
      generatedAt: new Date().toISOString(),
      warning,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching issues:', message);

    return NextResponse.json(
      { error: 'Failed to fetch issues', details: message },
      { status: 500 }
    );
  }
}
