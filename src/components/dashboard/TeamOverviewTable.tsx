'use client';

import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Flame, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { MetricTooltip } from './MetricTooltip';
import { ExplainabilityPanel } from './ExplainabilityPanel';
import { cn } from '@/lib/utils/cn';
import { formatPercent, getInitials, stringToColour, truncate } from '@/lib/utils/format';
import { METRIC_EXPLANATIONS } from '@/lib/utils/constants';
import type { ContributorStats, TeamSummary } from '@/types/processed';

interface TeamOverviewTableProps {
  contributors: ContributorStats[];
  teamSummary: TeamSummary | null;
  priorityNames: string[];
}

type SortKey = 'rank' | 'name' | 'totalCompleted' | 'onTimeRate' | 'late' | 'noDueDate' | 'weightedScore' | 'avgDelayDays';
type SortDirection = 'asc' | 'desc';

export function TeamOverviewTable({
  contributors,
  teamSummary,
  priorityNames,
}: TeamOverviewTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('weightedScore');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const maxScore = useMemo(() => {
    return Math.max(...contributors.map(c => c.weightedScore), 1);
  }, [contributors]);

  const sortedContributors = useMemo(() => {
    return [...contributors].sort((a, b) => {
      let comparison = 0;

      switch (sortKey) {
        case 'rank':
        case 'weightedScore':
          comparison = a.weightedScore - b.weightedScore;
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'totalCompleted':
          comparison = a.totalCompleted - b.totalCompleted;
          break;
        case 'onTimeRate':
          comparison = (a.onTimeRate ?? -1) - (b.onTimeRate ?? -1);
          break;
        case 'late':
          comparison = a.late - b.late;
          break;
        case 'noDueDate':
          comparison = a.noDueDate - b.noDueDate;
          break;
        case 'avgDelayDays':
          comparison = (a.avgDelayDays ?? 0) - (b.avgDelayDays ?? 0);
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [contributors, sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection(key === 'name' ? 'asc' : 'desc');
    }
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return null;
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3 h-3" />
    ) : (
      <ChevronDown className="w-3 h-3" />
    );
  };

  const getOnTimeRateColor = (rate: number | null) => {
    if (rate === null) return 'text-text-muted';
    if (rate >= 0.8) return 'text-success';
    if (rate >= 0.6) return 'text-warning';
    return 'text-danger';
  };

  const highPriorityNames = priorityNames.filter(name =>
    name.toLowerCase().includes('high') ||
    name.toLowerCase().includes('critical') ||
    name.toLowerCase().includes('urgent') ||
    name.toLowerCase().includes('blocker')
  );

  const getHighPriorityCount = (c: ContributorStats) => {
    return Object.entries(c.priorityCounts).reduce((sum, [name, count]) => {
      if (highPriorityNames.some(hp => hp.toLowerCase() === name.toLowerCase())) {
        return sum + count;
      }
      return sum;
    }, 0);
  };

  if (contributors.length === 0) {
    return (
      <div className="bg-white border border-border rounded-card p-8 text-center">
        <p className="text-text-muted">No contributor data available</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-border rounded-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-border">
            <tr>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('rank')}
                  className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                >
                  #
                  <SortIcon column="rank" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                >
                  Name
                  <SortIcon column="name" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleSort('totalCompleted')}
                    className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                  >
                    Tasks
                    <SortIcon column="totalCompleted" />
                  </button>
                  <MetricTooltip explanation={METRIC_EXPLANATIONS.totalCompleted} />
                </div>
              </th>
              <th className="px-4 py-3 text-left">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleSort('onTimeRate')}
                    className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                  >
                    On-Time
                    <SortIcon column="onTimeRate" />
                  </button>
                  <MetricTooltip explanation={METRIC_EXPLANATIONS.onTimeRate} />
                </div>
              </th>
              <th className="px-4 py-3 text-left">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleSort('late')}
                    className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                  >
                    Late
                    <SortIcon column="late" />
                  </button>
                  <MetricTooltip explanation={METRIC_EXPLANATIONS.lateCount} />
                </div>
              </th>
              <th className="px-4 py-3 text-left hidden lg:table-cell">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleSort('noDueDate')}
                    className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                  >
                    No Due
                    <SortIcon column="noDueDate" />
                  </button>
                  <MetricTooltip explanation={METRIC_EXPLANATIONS.noDueDate} />
                </div>
              </th>
              <th className="px-4 py-3 text-left hidden md:table-cell">
                <div className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  High Pri
                  <MetricTooltip explanation={METRIC_EXPLANATIONS.highPriority} />
                </div>
              </th>
              <th className="px-4 py-3 text-left">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleSort('weightedScore')}
                    className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                  >
                    Score
                    <SortIcon column="weightedScore" />
                  </button>
                  <MetricTooltip explanation={METRIC_EXPLANATIONS.weightedScore} />
                </div>
              </th>
              <th className="px-4 py-3 text-left hidden xl:table-cell">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleSort('avgDelayDays')}
                    className="flex items-center gap-1 text-xs font-semibold text-text-secondary uppercase tracking-wider hover:text-text-primary"
                  >
                    Avg Delay
                    <SortIcon column="avgDelayDays" />
                  </button>
                  <MetricTooltip explanation={METRIC_EXPLANATIONS.avgDelay} />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Flags
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedContributors.map((contributor, index) => {
              const rank = contributors.findIndex(c => c.assigneeId === contributor.assigneeId) + 1;
              const isExpanded = expandedRow === contributor.assigneeId;
              const highPriCount = getHighPriorityCount(contributor);

              return (
                <>
                  <tr
                    key={contributor.assigneeId || `unassigned-${index}`}
                    onClick={() => setExpandedRow(isExpanded ? null : contributor.assigneeId)}
                    className={cn(
                      'hover:bg-gray-50 cursor-pointer transition-colors',
                      isExpanded && 'bg-blue-50'
                    )}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-text-muted">
                      {rank}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                          style={{ backgroundColor: stringToColour(contributor.name) }}
                        >
                          {getInitials(contributor.name)}
                        </div>
                        <span className="text-sm font-medium text-text-primary" title={contributor.name}>
                          {truncate(contributor.name, 20)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-primary font-medium">
                      {contributor.totalCompleted}
                    </td>
                    <td className={cn('px-4 py-3 text-sm font-medium', getOnTimeRateColor(contributor.onTimeRate))}>
                      {formatPercent(contributor.onTimeRate)}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={contributor.late > 0 ? 'text-danger font-medium' : 'text-text-muted'}>
                        {contributor.late}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-muted hidden lg:table-cell">
                      {contributor.noDueDate}
                    </td>
                    <td className="px-4 py-3 text-sm hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        {highPriCount > 0 && <Flame className="w-3.5 h-3.5 text-danger" />}
                        <span className={highPriCount > 0 ? 'font-medium' : 'text-text-muted'}>
                          {highPriCount}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand rounded-full transition-all"
                            style={{ width: `${(contributor.weightedScore / maxScore) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-text-primary">
                          {contributor.weightedScore}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-muted hidden xl:table-cell">
                      {contributor.avgDelayDays !== null ? `${contributor.avgDelayDays}d` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {contributor.riskFlags.slice(0, 2).map((flag, i) => (
                          <Badge
                            key={i}
                            variant={flag.severity === 'critical' ? 'danger' : 'warning'}
                            size="sm"
                          >
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            {flag.type.replace(/_/g, ' ').toLowerCase()}
                          </Badge>
                        ))}
                        {contributor.riskFlags.length > 2 && (
                          <Badge variant="neutral" size="sm">
                            +{contributor.riskFlags.length - 2}
                          </Badge>
                        )}
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={10} className="px-4 py-4 bg-gray-50">
                        <ExplainabilityPanel
                          contributor={contributor}
                          priorityNames={priorityNames}
                          dateFrom={teamSummary?.filters.dateFrom || ''}
                          dateTo={teamSummary?.filters.dateTo || ''}
                        />
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
          {teamSummary && (
            <tfoot className="bg-gray-100 border-t-2 border-gray-300">
              <tr>
                <td className="px-4 py-3 text-sm font-semibold text-text-primary" colSpan={2}>
                  Team Total
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-text-primary">
                  {teamSummary.totalIssues}
                </td>
                <td className={cn('px-4 py-3 text-sm font-semibold', getOnTimeRateColor(teamSummary.teamOnTimeRate))}>
                  {formatPercent(teamSummary.teamOnTimeRate)}
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-danger">
                  {teamSummary.totalLate}
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-text-muted hidden lg:table-cell">
                  {teamSummary.totalNoDueDate}
                </td>
                <td className="px-4 py-3 hidden md:table-cell" colSpan={4}></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
