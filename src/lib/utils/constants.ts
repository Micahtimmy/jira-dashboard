export const DISCLAIMER = `Metrics are calculated from JIRA issues with status "Done" within the selected date range. On-time rate only includes tasks that had a recorded due date. Weighted score = sum of priority weights across completed tasks. This data reflects what was recorded in JIRA — discrepancies may arise if due dates or assignees were not maintained.`;

export const METRIC_EXPLANATIONS = {
  weightedScore: 'Sum of task weights based on priority. Higher score = more complex work delivered.',
  onTimeRate: 'Percentage of tasks completed by or before their JIRA due date. Only tasks WITH a due date are counted.',
  lateCount: 'Number of tasks resolved AFTER their due date.',
  avgDelay: 'Average number of calendar days after the due date that late tasks were resolved.',
  noDueDate: 'Tasks completed but with no due date recorded in JIRA. These cannot be assessed for timeliness.',
  highPriority: 'Count of high priority tasks completed (based on your JIRA priority scheme).',
  totalCompleted: 'Total tasks moved to Done status within the selected date range.',
  priorityBreakdown: 'Breakdown of completed tasks by their priority level.',
};

export const DEFAULT_PRIORITY_WEIGHTS: Record<string, number> = {
  Highest: 4,
  High: 3,
  Medium: 2,
  Low: 1,
  Lowest: 1,
};

export const DEFAULT_PRIORITY_COLORS: Record<string, string> = {
  Highest: '#dc2626',
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#3b82f6',
  Lowest: '#6b7280',
};

export const ON_TIME_COLOR = '#10b981';
export const LATE_COLOR = '#ef4444';
export const NO_DUE_DATE_COLOR = '#9ca3af';

export const CHART_COLORS = [
  '#0052CC', // Brand blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#f97316', // Orange
];

export function getPriorityWeight(priorityName: string, customWeights?: Record<string, number>): number {
  const weights = customWeights || DEFAULT_PRIORITY_WEIGHTS;
  const normalizedName = priorityName.toLowerCase();

  for (const [key, value] of Object.entries(weights)) {
    if (key.toLowerCase() === normalizedName) {
      return value;
    }
  }

  if (normalizedName.includes('high') || normalizedName.includes('critical') || normalizedName.includes('urgent')) {
    return 3;
  }
  if (normalizedName.includes('medium') || normalizedName.includes('normal')) {
    return 2;
  }
  return 1;
}

export function getPriorityColor(priorityName: string, customColors?: Record<string, string>): string {
  const colors = customColors || DEFAULT_PRIORITY_COLORS;
  const normalizedName = priorityName.toLowerCase();

  for (const [key, value] of Object.entries(colors)) {
    if (key.toLowerCase() === normalizedName) {
      return value;
    }
  }

  if (normalizedName.includes('high') || normalizedName.includes('critical') || normalizedName.includes('urgent')) {
    return '#ef4444';
  }
  if (normalizedName.includes('medium') || normalizedName.includes('normal')) {
    return '#f59e0b';
  }
  return '#3b82f6';
}
