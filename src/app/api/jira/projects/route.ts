import { NextResponse } from 'next/server';
import { fetchProjects } from '@/lib/jira/fetchers';
import { isJiraConfigured } from '@/lib/jira/client';
import { getCached, setCached, getCacheKey, TTL } from '@/lib/cache/server-cache';
import { DEMO_PROJECTS, DEMO_MODE_ENABLED } from '@/lib/demo/mock-data';
import type { JiraProject } from '@/types/jira';

export async function GET() {
  try {
    // Demo mode - return mock data
    if (DEMO_MODE_ENABLED || !isJiraConfigured()) {
      return NextResponse.json({
        projects: DEMO_PROJECTS,
        cached: false,
        demo: true,
      });
    }

    const cacheKey = getCacheKey('projects', {});
    const cached = getCached<JiraProject[]>(cacheKey);

    if (cached) {
      return NextResponse.json({ projects: cached, cached: true });
    }

    const projects = await fetchProjects();
    setCached(cacheKey, projects, TTL.META);

    return NextResponse.json({ projects, cached: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching projects:', message);

    // Fallback to demo data on error
    return NextResponse.json({
      projects: DEMO_PROJECTS,
      cached: false,
      demo: true,
      fallback: true,
    });
  }
}
