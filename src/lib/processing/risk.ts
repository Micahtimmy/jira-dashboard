import type { ContributorStats, RiskFlag } from '@/types/processed';
import { isHighPriority } from './scoring';

export function generateRiskFlags(
  stats: Omit<ContributorStats, 'riskFlags'>,
  highPriorityNames: string[] = ['High', 'Highest', 'Critical', 'Urgent', 'Blocker']
): RiskFlag[] {
  const flags: RiskFlag[] = [];

  if (
    stats.onTimeRate !== null &&
    stats.onTimeRate < 0.5 &&
    stats.totalCompleted >= 3
  ) {
    flags.push({
      type: 'HIGH_LATE_RATE',
      severity: 'critical',
      message: `On-time rate is only ${Math.round(stats.onTimeRate * 100)}% (below 50%)`,
    });
  }

  if (
    stats.late > 5 &&
    stats.onTimeRate !== null &&
    stats.onTimeRate < 0.7
  ) {
    flags.push({
      type: 'CONSISTENTLY_LATE',
      severity: 'warning',
      message: `${stats.late} tasks were delivered late`,
    });
  }

  if (stats.noDueDate === stats.totalCompleted && stats.totalCompleted > 0) {
    flags.push({
      type: 'ALL_TASKS_MISSING_DUE_DATE',
      severity: 'warning',
      message: 'All tasks missing due dates — cannot assess timeliness',
    });
  }

  const highPriorityCount = Object.entries(stats.priorityCounts).reduce(
    (sum, [name, count]) => {
      if (isHighPriority(name, highPriorityNames)) {
        return sum + count;
      }
      return sum;
    },
    0
  );

  if (highPriorityCount === 0 && stats.totalCompleted >= 5) {
    flags.push({
      type: 'ZERO_HIGH_PRIORITY',
      severity: 'warning',
      message: 'No high-priority tasks completed — may indicate task routing issues',
    });
  }

  if (stats.totalCompleted < 2) {
    flags.push({
      type: 'LOW_OUTPUT',
      severity: 'warning',
      message: 'Very few tasks completed in this period',
    });
  }

  return flags;
}

export function countRisksBySeverity(
  contributors: ContributorStats[]
): { critical: number; warning: number } {
  let critical = 0;
  let warning = 0;

  for (const contributor of contributors) {
    for (const flag of contributor.riskFlags) {
      if (flag.severity === 'critical') {
        critical++;
      } else {
        warning++;
      }
    }
  }

  return { critical, warning };
}

export function getContributorsWithRisks(
  contributors: ContributorStats[]
): Array<{
  name: string;
  assigneeId: string | null;
  flags: RiskFlag[];
}> {
  return contributors
    .filter(c => c.riskFlags.length > 0)
    .map(c => ({
      name: c.name,
      assigneeId: c.assigneeId,
      flags: c.riskFlags,
    }))
    .sort((a, b) => {
      const aCritical = a.flags.filter(f => f.severity === 'critical').length;
      const bCritical = b.flags.filter(f => f.severity === 'critical').length;
      if (aCritical !== bCritical) return bCritical - aCritical;
      return b.flags.length - a.flags.length;
    });
}
