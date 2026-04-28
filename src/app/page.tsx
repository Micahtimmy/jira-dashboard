'use client';

import { useState, useCallback, useEffect } from 'react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { useFilterState } from '@/hooks/useFilterState';
import { useJiraProjects } from '@/hooks/useJiraProjects';
import { useJiraBoards } from '@/hooks/useJiraBoards';
import { useJiraPriorities } from '@/hooks/useJiraPriorities';
import { useJiraMembers } from '@/hooks/useJiraMembers';
import { useJiraIssues } from '@/hooks/useJiraIssues';

export default function DashboardPage() {
  const [hasQueried, setHasQueried] = useState(false);
  const [activeQueryString, setActiveQueryString] = useState('');
  const [isDemo, setIsDemo] = useState(false);

  const {
    filters,
    setProject,
    setBoard,
    setDateRange,
    setDatePreset,
    setPriorities,
    setAssigneeFilter,
    resetFilters,
    isReadyToQuery,
    filtersAsQueryString,
  } = useFilterState();

  const { projects, isLoading: projectsLoading } = useJiraProjects();
  const { boards } = useJiraBoards(filters.projectKey);
  const { priorities, isLoading: prioritiesLoading } = useJiraPriorities();
  const { members } = useJiraMembers(filters.projectKey, filters.boardId);

  const {
    contributors,
    teamSummary,
    jqlUsed,
    jqlExplanation,
    rawIssueCount,
    warning,
    isLoading: issuesLoading,
    isFetching,
    error: issuesError,
    refetch,
    generatedAt,
  } = useJiraIssues(activeQueryString, hasQueried && activeQueryString.length > 0);

  // Check if we're in demo mode based on jqlExplanation
  useEffect(() => {
    if (jqlExplanation.some(line => line.includes('DEMO MODE'))) {
      setIsDemo(true);
    }
  }, [jqlExplanation]);

  useEffect(() => {
    if (priorities.length > 0 && filters.priorities.length === 0) {
      setPriorities(priorities.map(p => p.name));
    }
  }, [priorities, filters.priorities.length, setPriorities]);

  const handleGenerateReport = useCallback(() => {
    if (isReadyToQuery) {
      setActiveQueryString(filtersAsQueryString);
      setHasQueried(true);
    }
  }, [isReadyToQuery, filtersAsQueryString]);

  const handleRefresh = useCallback(() => {
    if (hasQueried) {
      refetch();
    }
  }, [hasQueried, refetch]);

  const handleResetFilters = useCallback(() => {
    resetFilters();
    setHasQueried(false);
    setActiveQueryString('');
  }, [resetFilters]);

  const isLoading = projectsLoading || prioritiesLoading || (issuesLoading && hasQueried);
  const hasData = contributors.length > 0;

  return (
    <DashboardShell
      filters={filters}
      onProjectChange={setProject}
      onBoardChange={setBoard}
      onDateRangeChange={setDateRange}
      onDatePresetChange={setDatePreset}
      onPrioritiesChange={setPriorities}
      onAssigneeFilterChange={setAssigneeFilter}
      onResetFilters={handleResetFilters}
      onGenerateReport={handleGenerateReport}
      onRefresh={handleRefresh}
      isReadyToQuery={isReadyToQuery}
      isLoading={isLoading}
      isFetching={isFetching}
      projects={projects}
      boards={boards}
      priorities={priorities}
      members={members}
      contributors={contributors}
      teamSummary={teamSummary}
      jqlUsed={jqlUsed}
      jqlExplanation={jqlExplanation}
      rawIssueCount={rawIssueCount}
      generatedAt={generatedAt}
      warning={warning}
      error={issuesError}
      hasData={hasData}
      hasQueried={hasQueried}
      isDemo={isDemo}
    />
  );
}
