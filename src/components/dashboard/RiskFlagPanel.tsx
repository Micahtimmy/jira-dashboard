'use client';

import { AlertTriangle, Info } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { getContributorsWithRisks } from '@/lib/processing/risk';
import type { ContributorStats } from '@/types/processed';

interface RiskFlagPanelProps {
  contributors: ContributorStats[];
}

export function RiskFlagPanel({ contributors }: RiskFlagPanelProps) {
  const riskyContributors = getContributorsWithRisks(contributors);

  if (riskyContributors.length === 0) {
    return null;
  }

  const criticalCount = riskyContributors.reduce(
    (sum, c) => sum + c.flags.filter(f => f.severity === 'critical').length,
    0
  );

  const warningCount = riskyContributors.reduce(
    (sum, c) => sum + c.flags.filter(f => f.severity === 'warning').length,
    0
  );

  return (
    <Card className="border-l-4 border-l-warning">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-warning">
          <AlertTriangle className="w-5 h-5" />
          Risk Summary
          {criticalCount > 0 && (
            <Badge variant="danger" size="sm">{criticalCount} critical</Badge>
          )}
          {warningCount > 0 && (
            <Badge variant="warning" size="sm">{warningCount} warning</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {riskyContributors.map(contributor => (
            <div
              key={contributor.assigneeId || 'unassigned'}
              className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 p-3 bg-gray-50 rounded-lg"
            >
              <div className="font-medium text-text-primary min-w-[140px]">
                {contributor.name}
              </div>
              <div className="flex flex-wrap gap-2">
                {contributor.flags
                  .sort((a, b) => {
                    if (a.severity !== b.severity) {
                      return a.severity === 'critical' ? -1 : 1;
                    }
                    return 0;
                  })
                  .map((flag, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm ${
                        flag.severity === 'critical'
                          ? 'bg-red-100 text-red-800 border border-red-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {flag.message}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-border flex items-start gap-2 text-xs text-text-muted">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>
            Risk flags are auto-generated based on delivery patterns. They indicate areas worth
            discussing, not definitive performance ratings. Context matters — some flags may
            have legitimate explanations (team changes, project complexity, etc.).
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
