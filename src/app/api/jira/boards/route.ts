import { NextRequest, NextResponse } from 'next/server';
import { fetchBoards } from '@/lib/jira/fetchers';
import { isJiraConfigured } from '@/lib/jira/client';
import { getCached, setCached, getCacheKey, TTL } from '@/lib/cache/server-cache';
import { DEMO_BOARDS, DEMO_MODE_ENABLED } from '@/lib/demo/mock-data';
import type { JiraBoard } from '@/types/jira';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const projectKey = searchParams.get('projectKey') || undefined;

    // Demo mode - return mock data
    if (DEMO_MODE_ENABLED || !isJiraConfigured()) {
      const filteredBoards = projectKey
        ? DEMO_BOARDS.filter(b => b.location?.projectKey === projectKey)
        : DEMO_BOARDS;

      return NextResponse.json({
        boards: filteredBoards,
        cached: false,
        demo: true,
      });
    }

    const cacheKey = getCacheKey('boards', { projectKey: projectKey || 'all' });
    const cached = getCached<JiraBoard[]>(cacheKey);

    if (cached) {
      return NextResponse.json({ boards: cached, cached: true });
    }

    const boards = await fetchBoards(projectKey);
    setCached(cacheKey, boards, TTL.META);

    return NextResponse.json({ boards, cached: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching boards:', message);

    // Fallback to demo data on error
    const searchParams = request.nextUrl.searchParams;
    const projectKey = searchParams.get('projectKey') || undefined;
    const filteredBoards = projectKey
      ? DEMO_BOARDS.filter(b => b.location?.projectKey === projectKey)
      : DEMO_BOARDS;

    return NextResponse.json({
      boards: filteredBoards,
      cached: false,
      demo: true,
      fallback: true,
    });
  }
}
