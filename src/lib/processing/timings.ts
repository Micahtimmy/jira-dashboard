import { parseISO, differenceInCalendarDays } from 'date-fns';
import type { JiraIssue } from '@/types/jira';
import type { ProcessedIssue } from '@/types/processed';

export interface TimingClassification {
  isOnTime: boolean | null;
  isLate: boolean | null;
  delayDays: number | null;
}

export function classifyTiming(issue: JiraIssue): TimingClassification {
  const resolutionDate = issue.fields.resolutiondate;
  const dueDate = issue.fields.duedate;

  if (!resolutionDate) {
    return {
      isOnTime: null,
      isLate: null,
      delayDays: null,
    };
  }

  if (!dueDate) {
    return {
      isOnTime: null,
      isLate: null,
      delayDays: null,
    };
  }

  const resolved = parseISO(resolutionDate);
  const due = parseISO(dueDate);

  const delayDays = differenceInCalendarDays(resolved, due);

  if (delayDays <= 0) {
    return {
      isOnTime: true,
      isLate: false,
      delayDays,
    };
  }

  return {
    isOnTime: false,
    isLate: true,
    delayDays,
  };
}

export function avgDelayDays(issues: ProcessedIssue[]): number | null {
  const lateIssues = issues.filter(
    issue => issue.isLate === true && issue.delayDays !== null && issue.delayDays > 0
  );

  if (lateIssues.length === 0) {
    return null;
  }

  const totalDelay = lateIssues.reduce(
    (sum, issue) => sum + (issue.delayDays || 0),
    0
  );

  return Math.round((totalDelay / lateIssues.length) * 10) / 10;
}

export function avgEarlyDays(issues: ProcessedIssue[]): number | null {
  const earlyIssues = issues.filter(
    issue => issue.isOnTime === true && issue.delayDays !== null && issue.delayDays < 0
  );

  if (earlyIssues.length === 0) {
    return null;
  }

  const totalEarly = earlyIssues.reduce(
    (sum, issue) => sum + Math.abs(issue.delayDays || 0),
    0
  );

  return Math.round((totalEarly / earlyIssues.length) * 10) / 10;
}

export function getTimingStatus(issue: ProcessedIssue): 'on-time' | 'late' | 'no-due-date' {
  if (issue.isOnTime === true) return 'on-time';
  if (issue.isLate === true) return 'late';
  return 'no-due-date';
}
