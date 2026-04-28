import { NextResponse } from 'next/server';
import { fetchPriorities } from '@/lib/jira/fetchers';
import { isJiraConfigured } from '@/lib/jira/client';
import { getCached, setCached, getCacheKey, TTL } from '@/lib/cache/server-cache';
import { DEMO_PRIORITIES, DEMO_MODE_ENABLED } from '@/lib/demo/mock-data';
import type { JiraPriority } from '@/types/jira';

export async function GET() {
  try {
    // Demo mode - return mock data
    if (DEMO_MODE_ENABLED || !isJiraConfigured()) {
      return NextResponse.json({
        priorities: DEMO_PRIORITIES,
        cached: false,
        demo: true,
      });
    }

    const cacheKey = getCacheKey('priorities', {});
    const cached = getCached<JiraPriority[]>(cacheKey);

    if (cached) {
      return NextResponse.json({ priorities: cached, cached: true });
    }

    const priorities = await fetchPriorities();
    setCached(cacheKey, priorities, TTL.META);

    return NextResponse.json({ priorities, cached: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching priorities:', message);

    // Fallback to demo data on error
    return NextResponse.json({
      priorities: DEMO_PRIORITIES,
      cached: false,
      demo: true,
      fallback: true,
    });
  }
}
