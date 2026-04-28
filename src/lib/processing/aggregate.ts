import { parseISO } from 'date-fns';
import type { JiraIssue, JiraPriority } from '@/types/jira';
import type {
  ProcessedIssue,
  ContributorStats,
  TeamSummary,
  AppliedFilters,
  PriorityConfig,
} from '@/types/processed';
import { classifyTiming, avgDelayDays, avgEarlyDays } from './timings';
import { computeWeightedScore, computeReliabilityBonus, calculatePriorityCounts } from './scoring';
import { generateRiskFlags } from './risk';
import { getPriorityWeight } from '@/lib/utils/constants';

export function processIssue(
  issue: JiraIssue,
  priorityConfigs?: PriorityConfig[]
): ProcessedIssue {
  const timing = classifyTiming(issue);
  const priorityName = issue.fields.priority?.name || 'None';

  let priorityWeight: number;
  if (priorityConfigs) {
    const config = priorityConfigs.find(
      p => p.name.toLowerCase() === priorityName.toLowerCase()
    );
    priorityWeight = config?.weight ?? getPriorityWeight(priorityName);
  } else {
    priorityWeight = getPriorityWeight(priorityName);
  }

  return {
    key: issue.key,
    summary: issue.fields.summary,
    assigneeName: issue.fields.assignee?.displayName || 'Unassigned',
    assigneeId: issue.fields.assignee?.accountId || null,
    priority: priorityName,
    priorityWeight,
    dueDate: issue.fields.duedate ? parseISO(issue.fields.duedate) : null,
    resolutionDate: issue.fields.resolutiondate
      ? parseISO(issue.fields.resolutiondate)
      : null,
    hasDueDate: !!issue.fields.duedate,
    isOnTime: timing.isOnTime,
    isLate: timing.isLate,
    delayDays: timing.delayDays,
    status: issue.fields.status.name,
    issueKey: issue.key,
  };
}

export function processIssues(
  rawIssues: JiraIssue[],
  filters: AppliedFilters,
  jiraPriorities?: JiraPriority[],
  priorityConfigs?: PriorityConfig[]
): { contributors: ContributorStats[]; teamSummary: TeamSummary } {
  const priorityNames = jiraPriorities
    ? jiraPriorities.map(p => p.name)
    : ['Highest', 'High', 'Medium', 'Low', 'Lowest'];

  const validIssues = rawIssues.filter(issue => {
    if (!issue.fields.resolutiondate) {
      console.warn(`Skipping issue ${issue.key}: no resolution date on Done issue`);
      return false;
    }
    return true;
  });

  const processedIssues = validIssues.map(issue =>
    processIssue(issue, priorityConfigs)
  );

  const groupedByAssignee = new Map<string | null, ProcessedIssue[]>();

  for (const issue of processedIssues) {
    const key = issue.assigneeId;
    if (!groupedByAssignee.has(key)) {
      groupedByAssignee.set(key, []);
    }
    groupedByAssignee.get(key)!.push(issue);
  }

  const contributors: ContributorStats[] = [];

  for (const [assigneeId, issues] of groupedByAssignee) {
    const name = issues[0]?.assigneeName || 'Unassigned';
    const totalCompleted = issues.length;

    const onTime = issues.filter(i => i.isOnTime === true).length;
    const late = issues.filter(i => i.isLate === true).length;
    const noDueDate = issues.filter(i => i.isOnTime === null).length;

    const tasksWithDueDate = onTime + late;
    const onTimeRate = tasksWithDueDate > 0 ? onTime / tasksWithDueDate : null;

    const priorityCounts = calculatePriorityCounts(issues, priorityNames);
    const weightedScore = computeWeightedScore(issues, priorityConfigs);
    const reliabilityBonus = computeReliabilityBonus(issues);

    const statsWithoutFlags = {
      assigneeId,
      name,
      totalCompleted,
      onTime,
      late,
      noDueDate,
      onTimeRate,
      priorityCounts,
      weightedScore: Math.round((weightedScore + reliabilityBonus) * 10) / 10,
      avgDelayDays: avgDelayDays(issues),
      avgEarlyDays: avgEarlyDays(issues),
      issues,
    };

    const highPriorityNames = priorityNames.filter(name =>
      name.toLowerCase().includes('high') ||
      name.toLowerCase().includes('critical') ||
      name.toLowerCase().includes('urgent') ||
      name.toLowerCase().includes('blocker')
    );

    const riskFlags = generateRiskFlags(statsWithoutFlags, highPriorityNames);

    contributors.push({
      ...statsWithoutFlags,
      riskFlags,
    });
  }

  contributors.sort((a, b) => b.weightedScore - a.weightedScore);

  const totalIssues = processedIssues.length;
  const totalOnTime = processedIssues.filter(i => i.isOnTime === true).length;
  const totalLate = processedIssues.filter(i => i.isLate === true).length;
  const totalNoDueDate = processedIssues.filter(i => i.isOnTime === null).length;

  const tasksWithDueDate = totalOnTime + totalLate;
  const teamOnTimeRate = tasksWithDueDate > 0 ? totalOnTime / tasksWithDueDate : null;

  const topContributor = contributors[0]?.name || 'N/A';

  const reliableCandidates = contributors.filter(c => c.totalCompleted >= 3 && c.onTimeRate !== null);
  const mostReliable = reliableCandidates.length > 0
    ? reliableCandidates.sort((a, b) => (b.onTimeRate ?? 0) - (a.onTimeRate ?? 0))[0].name
    : null;

  const atRiskCandidates = contributors.filter(c => c.totalCompleted >= 3);
  const mostAtRisk = atRiskCandidates.length > 0
    ? atRiskCandidates.sort((a, b) => {
        if (b.late !== a.late) return b.late - a.late;
        return (a.onTimeRate ?? 1) - (b.onTimeRate ?? 1);
      })[0].name
    : null;

  const teamSummary: TeamSummary = {
    totalIssues,
    totalOnTime,
    totalLate,
    totalNoDueDate,
    teamOnTimeRate,
    topContributor,
    mostReliable,
    mostAtRisk,
    generatedAt: new Date(),
    filters,
  };

  return { contributors, teamSummary };
}
