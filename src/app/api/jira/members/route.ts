import { NextRequest, NextResponse } from 'next/server';
import { fetchProjectMembers, fetchBoardMembers } from '@/lib/jira/fetchers';
import { isJiraConfigured } from '@/lib/jira/client';
import { getCached, setCached, getCacheKey, TTL } from '@/lib/cache/server-cache';
import { DEMO_USERS, DEMO_MODE_ENABLED } from '@/lib/demo/mock-data';
import type { JiraUser } from '@/types/jira';
import { z } from 'zod';

const QueryParamsSchema = z.object({
  projectKey: z.string().optional(),
  boardId: z.string().optional().transform(val => val ? parseInt(val, 10) : undefined),
});

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const params = QueryParamsSchema.parse({
      projectKey: searchParams.get('projectKey') || undefined,
      boardId: searchParams.get('boardId') || undefined,
    });

    // Demo mode - return mock data
    if (DEMO_MODE_ENABLED || !isJiraConfigured()) {
      // Simulate different teams for different boards
      let members = DEMO_USERS;
      if (params.boardId === 1) {
        members = DEMO_USERS.slice(0, 4);
      } else if (params.boardId === 2) {
        members = DEMO_USERS.slice(4, 8);
      } else if (params.boardId === 3 || params.boardId === 4) {
        members = DEMO_USERS.slice(0, 5);
      }

      return NextResponse.json({
        members,
        cached: false,
        demo: true,
      });
    }

    if (!params.projectKey && !params.boardId) {
      return NextResponse.json(
        { error: 'Either projectKey or boardId is required' },
        { status: 400 }
      );
    }

    const cacheKey = getCacheKey('members', {
      projectKey: params.projectKey,
      boardId: params.boardId,
    });
    const cached = getCached<JiraUser[]>(cacheKey);

    if (cached) {
      return NextResponse.json({ members: cached, cached: true });
    }

    let members: JiraUser[];

    if (params.boardId) {
      members = await fetchBoardMembers(params.boardId);
    } else if (params.projectKey) {
      members = await fetchProjectMembers(params.projectKey);
    } else {
      members = [];
    }

    setCached(cacheKey, members, TTL.META);

    return NextResponse.json({ members, cached: false });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: error.errors },
        { status: 400 }
      );
    }

    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching members:', message);

    // Fallback to demo data on error
    return NextResponse.json({
      members: DEMO_USERS,
      cached: false,
      demo: true,
      fallback: true,
    });
  }
}
