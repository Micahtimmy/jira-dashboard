'use client';

import { useState } from 'react';
import { ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate, formatPercent, formatDelay } from '@/lib/utils/format';
import { getPriorityColor } from '@/lib/utils/constants';
import type { ContributorStats, ProcessedIssue } from '@/types/processed';

interface ExplainabilityPanelProps {
  contributor: ContributorStats;
  priorityNames: string[];
  dateFrom: string;
  dateTo: string;
}

const ISSUES_PER_PAGE = 10;

export function ExplainabilityPanel({
  contributor,
  priorityNames,
  dateFrom,
  dateTo,
}: ExplainabilityPanelProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(contributor.issues.length / ISSUES_PER_PAGE);
  const startIndex = (currentPage - 1) * ISSUES_PER_PAGE;
  const paginatedIssues = contributor.issues
    .sort((a, b) => {
      if (!a.resolutionDate || !b.resolutionDate) return 0;
      return b.resolutionDate.getTime() - a.resolutionDate.getTime();
    })
    .slice(startIndex, startIndex + ISSUES_PER_PAGE);

  const priorityBreakdown = priorityNames
    .map(name => ({
      name,
      count: contributor.priorityCounts[name] || 0,
    }))
    .filter(p => p.count > 0);

  const getStatusBadge = (issue: ProcessedIssue) => {
    if (issue.isOnTime === true) {
      return <Badge variant="success" size="sm">On-time</Badge>;
    }
    if (issue.isLate === true) {
      return <Badge variant="danger" size="sm">Late</Badge>;
    }
    return <Badge variant="neutral" size="sm">No due date</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border-l-4 border-l-brand p-4 rounded-r-lg">
        <h4 className="font-semibold text-text-primary mb-2">
          Contribution Summary for {contributor.name}
        </h4>
        <div className="prose prose-sm max-w-none text-text-secondary">
          <p>
            {contributor.name} completed <strong>{contributor.totalCompleted}</strong> task
            {contributor.totalCompleted !== 1 ? 's' : ''} between {dateFrom} and {dateTo}.
          </p>
          <ul className="mt-2 space-y-1">
            <li>
              <strong>{contributor.onTime}</strong> task{contributor.onTime !== 1 ? 's' : ''} (
              {formatPercent(contributor.onTimeRate)}) {contributor.onTime === 1 ? 'was' : 'were'} delivered on time.
            </li>
            {contributor.late > 0 && (
              <li>
                <strong className="text-danger">{contributor.late}</strong> task{contributor.late !== 1 ? 's' : ''} {contributor.late === 1 ? 'was' : 'were'} delivered late
                {contributor.avgDelayDays !== null && (
                  <> — an average of <strong>{contributor.avgDelayDays}</strong> days after the due date</>
                )}
                .
              </li>
            )}
            {contributor.noDueDate > 0 && (
              <li>
                <strong className="text-text-muted">{contributor.noDueDate}</strong> task{contributor.noDueDate !== 1 ? 's' : ''} had no due date recorded.
              </li>
            )}
            <li>
              Priority breakdown: {priorityBreakdown.map((p, i) => (
                <span key={p.name}>
                  <strong>{p.count}</strong> {p.name}
                  {i < priorityBreakdown.length - 1 ? ', ' : ''}
                </span>
              ))}
              {priorityBreakdown.length === 0 && <span className="text-text-muted">N/A</span>}
            </li>
            <li>
              Weighted contribution score: <strong>{contributor.weightedScore}</strong> points.
            </li>
            {contributor.avgEarlyDays !== null && contributor.avgEarlyDays > 0 && (
              <li>
                On average, on-time tasks were delivered <strong>{contributor.avgEarlyDays}</strong> days ahead of schedule.
              </li>
            )}
          </ul>
          {contributor.riskFlags.length > 0 && (
            <div className="mt-3 p-2 bg-amber-50 rounded border border-amber-200">
              <p className="font-medium text-amber-800 flex items-center gap-1">
                Flags:
              </p>
              <ul className="mt-1 text-amber-700">
                {contributor.riskFlags.map((flag, i) => (
                  <li key={i}>{flag.message}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-border flex items-center justify-between">
          <h5 className="text-sm font-medium text-text-primary">
            Individual Tasks ({contributor.issues.length})
          </h5>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-text-muted">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-text-secondary uppercase">Issue</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-text-secondary uppercase">Summary</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-text-secondary uppercase">Priority</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-text-secondary uppercase">Due</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-text-secondary uppercase">Resolved</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-text-secondary uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedIssues.map(issue => (
                <tr key={issue.key} className="hover:bg-gray-50">
                  <td className="px-3 py-2">
                    <a
                      href={`${process.env.NEXT_PUBLIC_JIRA_BASE_URL || ''}/browse/${issue.key}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand hover:underline font-medium flex items-center gap-1"
                      onClick={e => e.stopPropagation()}
                    >
                      {issue.key}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="px-3 py-2 text-text-primary max-w-xs truncate" title={issue.summary}>
                    {issue.summary.length > 60 ? issue.summary.substring(0, 60) + '...' : issue.summary}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white"
                      style={{ backgroundColor: getPriorityColor(issue.priority) }}
                    >
                      {issue.priority}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-text-muted whitespace-nowrap">
                    {formatDate(issue.dueDate)}
                  </td>
                  <td className="px-3 py-2 text-text-muted whitespace-nowrap">
                    {formatDate(issue.resolutionDate)}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {getStatusBadge(issue)}
                      {issue.delayDays !== null && issue.delayDays !== 0 && (
                        <span className="text-xs text-text-muted">
                          {formatDelay(issue.delayDays)}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
