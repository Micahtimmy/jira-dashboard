import type { ProcessedIssue, PriorityConfig } from '@/types/processed';
import { getPriorityWeight } from '@/lib/utils/constants';

export function computeWeightedScore(
  issues: ProcessedIssue[],
  priorityConfigs?: PriorityConfig[]
): number {
  let score = 0;

  for (const issue of issues) {
    if (priorityConfigs) {
      const config = priorityConfigs.find(
        p => p.name.toLowerCase() === issue.priority.toLowerCase()
      );
      score += config?.weight ?? getPriorityWeight(issue.priority);
    } else {
      score += issue.priorityWeight;
    }
  }

  return score;
}

export function computeReliabilityBonus(
  issues: ProcessedIssue[],
  highPriorityNames: string[] = ['High', 'Highest', 'Critical', 'Urgent']
): number {
  let bonus = 0;

  for (const issue of issues) {
    const isHighPriority = highPriorityNames.some(
      name => issue.priority.toLowerCase() === name.toLowerCase()
    );

    if (isHighPriority && issue.isOnTime === true) {
      bonus += 0.5;
    }
  }

  return bonus;
}

export function calculatePriorityCounts(
  issues: ProcessedIssue[],
  priorityNames: string[]
): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const name of priorityNames) {
    counts[name] = 0;
  }

  for (const issue of issues) {
    const matchedPriority = priorityNames.find(
      name => name.toLowerCase() === issue.priority.toLowerCase()
    );

    if (matchedPriority) {
      counts[matchedPriority]++;
    } else {
      if (!counts['Other']) {
        counts['Other'] = 0;
      }
      counts['Other']++;
    }
  }

  return counts;
}

export function isHighPriority(
  priorityName: string,
  highPriorityNames: string[] = ['High', 'Highest', 'Critical', 'Urgent', 'Blocker']
): boolean {
  return highPriorityNames.some(
    name => priorityName.toLowerCase() === name.toLowerCase()
  );
}
