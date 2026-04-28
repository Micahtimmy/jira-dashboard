export interface FilterState {
  projectKey: string | null;
  projectName: string | null;
  boardId: number | null;
  boardName: string | null;
  dateFrom: Date | null;
  dateTo: Date | null;
  priorities: string[];
  assigneeFilter: string[];
}

export type DatePreset = '7d' | '14d' | '30d' | '60d' | '90d' | 'custom';

export interface FilterPanelProps {
  filters: FilterState;
  onProjectChange: (key: string, name: string) => void;
  onBoardChange: (id: number | null, name: string | null) => void;
  onDateRangeChange: (from: Date, to: Date) => void;
  onDatePresetChange: (preset: DatePreset) => void;
  onPrioritiesChange: (priorities: string[]) => void;
  onAssigneeFilterChange: (accountIds: string[]) => void;
  onResetFilters: () => void;
  onGenerateReport: () => void;
  isReadyToQuery: boolean;
  isLoading: boolean;
  availablePriorities: Array<{ id: string; name: string; iconUrl?: string }>;
}
