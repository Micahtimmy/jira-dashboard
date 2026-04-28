import { format } from 'date-fns';
import type { FilterState } from '@/types/filters';

export function buildJQL(params: FilterState): string {
  const conditions: string[] = [];

  conditions.push('status = Done');

  if (params.projectKey) {
    conditions.push(`project = "${params.projectKey}"`);
  }

  if (params.dateFrom && params.dateTo) {
    const fromStr = format(params.dateFrom, 'yyyy-MM-dd');
    const toStr = format(params.dateTo, 'yyyy-MM-dd');
    conditions.push(`resolutiondate >= "${fromStr}"`);
    conditions.push(`resolutiondate <= "${toStr}"`);
  }

  if (params.priorities && params.priorities.length > 0) {
    const priorityList = params.priorities.map(p => `"${p}"`).join(', ');
    conditions.push(`priority IN (${priorityList})`);
  }

  if (params.assigneeFilter && params.assigneeFilter.length > 0) {
    const assigneeList = params.assigneeFilter.map(id => `"${id}"`).join(', ');
    conditions.push(`assignee IN (${assigneeList})`);
  }

  const jql = conditions.join(' AND ') + ' ORDER BY resolutiondate ASC';

  return jql;
}

export function buildJQLForBoard(boardId: number, params: Omit<FilterState, 'boardId'>): string {
  const conditions: string[] = [];

  conditions.push('status = Done');

  if (params.dateFrom && params.dateTo) {
    const fromStr = format(params.dateFrom, 'yyyy-MM-dd');
    const toStr = format(params.dateTo, 'yyyy-MM-dd');
    conditions.push(`resolutiondate >= "${fromStr}"`);
    conditions.push(`resolutiondate <= "${toStr}"`);
  }

  if (params.priorities && params.priorities.length > 0) {
    const priorityList = params.priorities.map(p => `"${p}"`).join(', ');
    conditions.push(`priority IN (${priorityList})`);
  }

  if (params.assigneeFilter && params.assigneeFilter.length > 0) {
    const assigneeList = params.assigneeFilter.map(id => `"${id}"`).join(', ');
    conditions.push(`assignee IN (${assigneeList})`);
  }

  const jql = conditions.join(' AND ') + ' ORDER BY resolutiondate ASC';

  return jql;
}

export function buildJQLExplainer(params: FilterState): string[] {
  const explanations: string[] = [];

  explanations.push('✓ Only tasks with status "Done"');

  if (params.projectKey) {
    explanations.push(`✓ Within project: ${params.projectKey} (${params.projectName || 'Unknown'})`);
  }

  if (params.boardId && params.boardName) {
    explanations.push(`✓ Filtered to board: ${params.boardName}`);
  }

  if (params.dateFrom && params.dateTo) {
    const fromStr = format(params.dateFrom, 'MMM d, yyyy');
    const toStr = format(params.dateTo, 'MMM d, yyyy');
    explanations.push(`✓ Resolved between ${fromStr} and ${toStr}`);
  }

  if (params.priorities && params.priorities.length > 0) {
    explanations.push(`✓ Priority levels: ${params.priorities.join(', ')}`);
  } else {
    explanations.push('✓ All priority levels included');
  }

  if (params.assigneeFilter && params.assigneeFilter.length > 0) {
    explanations.push(`✓ Filtered to ${params.assigneeFilter.length} specific team member(s)`);
  } else {
    explanations.push('✓ All team members included');
  }

  explanations.push('✓ Sorted by resolution date (oldest first)');

  return explanations;
}
