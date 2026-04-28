'use client';

import { useState } from 'react';
import { RefreshCw, ChevronDown, ChevronUp, Info, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FilterPanel } from './FilterPanel';
import { MetricCard } from './MetricCard';
import { TeamOverviewTable } from './TeamOverviewTable';
import { ContributionBarChart } from './ContributionBarChart';
import { DeliveryQualityChart } from './DeliveryQualityChart';
import { PriorityBreakdownChart } from './PriorityBreakdownChart';
import { RiskFlagPanel } from './RiskFlagPanel';
import { EmptyState } from './EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { formatPercent, formatDate } from '@/lib/utils/format';
import { DISCLAIMER, METRIC_EXPLANATIONS } from '@/lib/utils/constants';
import type { ContributorStats, TeamSummary } from '@/types/processed';
import type { FilterState, DatePreset } from '@/types/filters';
import type { JiraProject, JiraBoard, JiraPriority, JiraUser } from '@/types/jira';

interface DashboardShellProps {
  filters: FilterState;
  onProjectChange: (key: string, name: string) => void;
  onBoardChange: (id: number | null, name: string | null) => void;
  onDateRangeChange: (from: Date, to: Date) => void;
  onDatePresetChange: (preset: DatePreset) => void;
  onPrioritiesChange: (priorities: string[]) => void;
  onAssigneeFilterChange: (accountIds: string[]) => void;
  onResetFilters: () => void;
  onGenerateReport: () => void;
  onRefresh: () => void;
  isReadyToQuery: boolean;
  isLoading: boolean;
  isFetching: boolean;
  projects: JiraProject[];
  boards: JiraBoard[];
  priorities: JiraPriority[];
  members: JiraUser[];
  contributors: ContributorStats[];
  teamSummary: TeamSummary | null;
  jqlUsed: string;
  jqlExplanation: string[];
  rawIssueCount: number;
  generatedAt: string | undefined;
  warning: string | undefined;
  error: Error | null;
  hasData: boolean;
  hasQueried: boolean;
  isDemo?: boolean;
}

export function DashboardShell({
  filters,
  onProjectChange,
  onBoardChange,
  onDateRangeChange,
  onDatePresetChange,
  onPrioritiesChange,
  onAssigneeFilterChange,
  onResetFilters,
  onGenerateReport,
  onRefresh,
  isReadyToQuery,
  isLoading,
  isFetching,
  projects,
  boards,
  priorities,
  members,
  contributors,
  teamSummary,
  jqlUsed,
  jqlExplanation,
  rawIssueCount,
  generatedAt,
  warning,
  error,
  hasData,
  hasQueried,
  isDemo = false,
}: DashboardShellProps) {
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  const priorityNames = priorities.length > 0
    ? priorities.map(p => p.name)
    : ['Highest', 'High', 'Medium', 'Low', 'Lowest'];

  const getOnTimeVariant = (rate: number | null): 'success' | 'warning' | 'danger' | 'default' => {
    if (rate === null) return 'default';
    if (rate >= 0.8) return 'success';
    if (rate >= 0.6) return 'warning';
    return 'danger';
  };

  return (
    <div className="min-h-screen bg-surface-muted">
      <header className="bg-white border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand rounded flex items-center justify-center">
                <span className="text-white font-bold text-sm">TC</span>
              </div>
              <h1 className="text-xl font-bold text-text-primary font-heading">
                Team Contribution Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-4">
              {generatedAt && (
                <span className="text-sm text-text-muted hidden sm:block">
                  Last updated: {formatDate(generatedAt)}
                </span>
              )}
              {hasData && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRefresh}
                  disabled={isFetching}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {isDemo && (
        <div className="bg-amber-500 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex items-center justify-center gap-2 text-sm font-medium">
              <AlertCircle className="w-4 h-4" />
              <span>DEMO MODE — Using simulated data. Configure JIRA credentials in .env.local for live data.</span>
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <button
            onClick={() => setShowDisclaimer(!showDisclaimer)}
            className="flex items-center gap-2 text-sm text-blue-700 hover:text-blue-900 w-full"
          >
            <Info className="w-4 h-4" />
            <span>Data disclaimer & methodology</span>
            {showDisclaimer ? <ChevronUp className="w-4 h-4 ml-auto" /> : <ChevronDown className="w-4 h-4 ml-auto" />}
          </button>
          {showDisclaimer && (
            <p className="mt-2 text-sm text-blue-600 pb-2">
              {DISCLAIMER}
            </p>
          )}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <FilterPanel
          filters={filters}
          onProjectChange={onProjectChange}
          onBoardChange={onBoardChange}
          onDateRangeChange={onDateRangeChange}
          onDatePresetChange={onDatePresetChange}
          onPrioritiesChange={onPrioritiesChange}
          onAssigneeFilterChange={onAssigneeFilterChange}
          onResetFilters={onResetFilters}
          onGenerateReport={onGenerateReport}
          isReadyToQuery={isReadyToQuery}
          isLoading={isLoading}
          projects={projects}
          boards={boards}
          priorities={priorities}
          members={members}
          jqlUsed={jqlUsed}
          jqlExplanation={jqlExplanation}
        />

        {warning && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">{warning}</p>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Spinner size="lg" />
            <p className="mt-4 text-text-secondary">Fetching data from JIRA...</p>
          </div>
        )}

        {error && (
          <EmptyState
            type="error"
            title="Failed to fetch data"
            description={error.message || 'An unexpected error occurred'}
            action={
              <Button onClick={onGenerateReport} variant="primary">
                Try Again
              </Button>
            }
          />
        )}

        {!isLoading && !error && !hasQueried && (
          <EmptyState
            type="no-query"
            title="Ready to generate report"
            description="Select a project, date range, and click 'Generate Report' to see team contribution metrics."
          />
        )}

        {!isLoading && !error && hasQueried && !hasData && (
          <EmptyState
            type="no-data"
            title="No completed tasks found"
            description={`No tasks with status "Done" were found in ${filters.projectName || filters.projectKey} for the selected date range. Try widening the date range or checking a different project.`}
          />
        )}

        {!isLoading && !error && hasData && teamSummary && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Total Tasks Completed"
                value={teamSummary.totalIssues}
                explanation={METRIC_EXPLANATIONS.totalCompleted}
              />
              <MetricCard
                title="Team On-Time Rate"
                value={formatPercent(teamSummary.teamOnTimeRate)}
                variant={getOnTimeVariant(teamSummary.teamOnTimeRate)}
                explanation={METRIC_EXPLANATIONS.onTimeRate}
              />
              <MetricCard
                title="Total Late Tasks"
                value={teamSummary.totalLate}
                variant={teamSummary.totalLate > 0 ? 'danger' : 'default'}
                explanation={METRIC_EXPLANATIONS.lateCount}
              />
              <MetricCard
                title="Top Contributor"
                value={teamSummary.topContributor}
                subtitle="by weighted score"
                explanation="The team member with the highest weighted contribution score for this period."
              />
            </div>

            <TeamOverviewTable
              contributors={contributors}
              teamSummary={teamSummary}
              priorityNames={priorityNames}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ContributionBarChart contributors={contributors} />
              <DeliveryQualityChart contributors={contributors} />
            </div>

            <PriorityBreakdownChart
              contributors={contributors}
              priorityNames={priorityNames}
            />

            <RiskFlagPanel contributors={contributors} />

            <footer className="text-center py-6 border-t border-border">
              <p className="text-xs text-text-muted">
                Generated at {generatedAt ? formatDate(generatedAt) : 'N/A'} |{' '}
                {rawIssueCount} issues processed |{' '}
                Data may be cached up to 5 minutes
              </p>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
