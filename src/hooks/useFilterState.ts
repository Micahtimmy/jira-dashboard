import { useState, useCallback, useMemo } from 'react';
import { format, subDays } from 'date-fns';
import type { FilterState, DatePreset } from '@/types/filters';

const DEFAULT_FILTER_STATE: FilterState = {
  projectKey: null,
  projectName: null,
  boardId: null,
  boardName: null,
  dateFrom: subDays(new Date(), 30),
  dateTo: new Date(),
  priorities: [],
  assigneeFilter: [],
};

export function useFilterState() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);

  const setProject = useCallback((key: string, name: string) => {
    setFilters(prev => ({
      ...prev,
      projectKey: key,
      projectName: name,
      boardId: null,
      boardName: null,
    }));
  }, []);

  const setBoard = useCallback((id: number | null, name: string | null) => {
    setFilters(prev => ({
      ...prev,
      boardId: id,
      boardName: name,
    }));
  }, []);

  const setDateRange = useCallback((from: Date, to: Date) => {
    setFilters(prev => ({
      ...prev,
      dateFrom: from,
      dateTo: to,
    }));
  }, []);

  const setDatePreset = useCallback((preset: DatePreset) => {
    const today = new Date();
    let from: Date;

    switch (preset) {
      case '7d':
        from = subDays(today, 7);
        break;
      case '14d':
        from = subDays(today, 14);
        break;
      case '30d':
        from = subDays(today, 30);
        break;
      case '60d':
        from = subDays(today, 60);
        break;
      case '90d':
        from = subDays(today, 90);
        break;
      case 'custom':
        return;
      default:
        from = subDays(today, 30);
    }

    setFilters(prev => ({
      ...prev,
      dateFrom: from,
      dateTo: today,
    }));
  }, []);

  const setPriorities = useCallback((priorities: string[]) => {
    setFilters(prev => ({
      ...prev,
      priorities,
    }));
  }, []);

  const setAssigneeFilter = useCallback((accountIds: string[]) => {
    setFilters(prev => ({
      ...prev,
      assigneeFilter: accountIds,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTER_STATE);
  }, []);

  const isReadyToQuery = useMemo(() => {
    return !!(
      filters.projectKey &&
      filters.dateFrom &&
      filters.dateTo
    );
  }, [filters.projectKey, filters.dateFrom, filters.dateTo]);

  const filtersAsQueryString = useMemo(() => {
    const params = new URLSearchParams();

    if (filters.projectKey) {
      params.set('projectKey', filters.projectKey);
    }
    if (filters.projectName) {
      params.set('projectName', filters.projectName);
    }
    if (filters.boardId) {
      params.set('boardId', filters.boardId.toString());
    }
    if (filters.boardName) {
      params.set('boardName', filters.boardName);
    }
    if (filters.dateFrom) {
      params.set('dateFrom', format(filters.dateFrom, 'yyyy-MM-dd'));
    }
    if (filters.dateTo) {
      params.set('dateTo', format(filters.dateTo, 'yyyy-MM-dd'));
    }
    if (filters.priorities.length > 0) {
      params.set('priorities', filters.priorities.join(','));
    }
    if (filters.assigneeFilter.length > 0) {
      params.set('assigneeFilter', filters.assigneeFilter.join(','));
    }

    return params.toString();
  }, [filters]);

  return {
    filters,
    setProject,
    setBoard,
    setDateRange,
    setDatePreset,
    setPriorities,
    setAssigneeFilter,
    resetFilters,
    isReadyToQuery,
    filtersAsQueryString,
  };
}
