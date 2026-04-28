'use client';

import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils/cn';
import type { FilterState, DatePreset } from '@/types/filters';
import type { JiraProject, JiraBoard, JiraPriority, JiraUser } from '@/types/jira';

interface FilterPanelProps {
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
  projects: JiraProject[];
  boards: JiraBoard[];
  priorities: JiraPriority[];
  members: JiraUser[];
  jqlUsed?: string;
  jqlExplanation?: string[];
}

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '14d', label: '14 days' },
  { value: '30d', label: '30 days' },
  { value: '60d', label: '60 days' },
  { value: '90d', label: '90 days' },
  { value: 'custom', label: 'Custom' },
];

export function FilterPanel({
  filters,
  onProjectChange,
  onBoardChange,
  onDateRangeChange,
  onDatePresetChange,
  onPrioritiesChange,
  onAssigneeFilterChange,
  onResetFilters,
  onGenerateReport,
  isReadyToQuery,
  isLoading,
  projects,
  boards,
  priorities,
  members,
  jqlUsed,
  jqlExplanation,
}: FilterPanelProps) {
  const [showJqlPreview, setShowJqlPreview] = useState(false);
  const [activePreset, setActivePreset] = useState<DatePreset>('30d');

  const handleProjectSelect = (value: string) => {
    const project = projects.find(p => p.key === value);
    if (project) {
      onProjectChange(project.key, project.name);
    }
  };

  const handleBoardSelect = (value: string) => {
    if (value === 'all') {
      onBoardChange(null, null);
    } else {
      const board = boards.find(b => b.id.toString() === value);
      if (board) {
        onBoardChange(board.id, board.name);
      }
    }
  };

  const handlePresetClick = (preset: DatePreset) => {
    setActivePreset(preset);
    onDatePresetChange(preset);
  };

  const togglePriority = (priorityName: string) => {
    const newPriorities = filters.priorities.includes(priorityName)
      ? filters.priorities.filter(p => p !== priorityName)
      : [...filters.priorities, priorityName];
    onPrioritiesChange(newPriorities);
  };

  const toggleAllPriorities = () => {
    if (filters.priorities.length === priorities.length) {
      onPrioritiesChange([]);
    } else {
      onPrioritiesChange(priorities.map(p => p.name));
    }
  };

  const toggleMember = (accountId: string) => {
    const newMembers = filters.assigneeFilter.includes(accountId)
      ? filters.assigneeFilter.filter(id => id !== accountId)
      : [...filters.assigneeFilter, accountId];
    onAssigneeFilterChange(newMembers);
  };

  const filteredBoards = useMemo(() => {
    if (!filters.projectKey) return [];
    return boards.filter(b =>
      b.location?.projectKey === filters.projectKey
    );
  }, [boards, filters.projectKey]);

  return (
    <div className="space-y-4 p-4 bg-white border border-border rounded-card">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-text-secondary">
            Project <span className="text-danger">*</span>
          </label>
          <Select
            value={filters.projectKey || ''}
            onValueChange={handleProjectSelect}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map(project => (
                <SelectItem key={project.id} value={project.key}>
                  <span className="font-medium">{project.key}</span>
                  <span className="text-text-muted ml-2">{project.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-text-secondary">
            Board / Team
            <span className="text-text-muted text-xs ml-1">(optional)</span>
          </label>
          <Select
            value={filters.boardId?.toString() || 'all'}
            onValueChange={handleBoardSelect}
            disabled={!filters.projectKey}
          >
            <SelectTrigger>
              <SelectValue placeholder="All boards" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All boards (entire project)</SelectItem>
              {filteredBoards.map(board => (
                <SelectItem key={board.id} value={board.id.toString()}>
                  <span className="font-medium">{board.name}</span>
                  <Badge variant="neutral" size="sm" className="ml-2">
                    {board.type}
                  </Badge>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {filters.boardName && (
            <p className="text-xs text-text-muted">
              Filtering to: {filters.boardName}
            </p>
          )}
        </div>

        <div className="space-y-2 lg:col-span-2">
          <label className="text-sm font-medium text-text-secondary">
            Date Range <span className="text-danger">*</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {DATE_PRESETS.map(preset => (
              <button
                key={preset.value}
                onClick={() => handlePresetClick(preset.value)}
                className={cn(
                  'px-3 py-1 text-xs rounded-full border transition-colors',
                  activePreset === preset.value
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-text-secondary border-gray-300 hover:bg-gray-50'
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
          {activePreset === 'custom' && (
            <DateRangePicker
              dateFrom={filters.dateFrom}
              dateTo={filters.dateTo}
              onDateChange={onDateRangeChange}
            />
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-text-secondary">
            Priority Levels
          </label>
          <button
            onClick={toggleAllPriorities}
            className="text-xs text-brand hover:underline"
          >
            {filters.priorities.length === priorities.length ? 'Deselect all' : 'Select all'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {priorities.map(priority => (
            <button
              key={priority.id}
              onClick={() => togglePriority(priority.name)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full border transition-colors',
                filters.priorities.includes(priority.name)
                  ? 'bg-brand text-white border-brand'
                  : 'bg-white text-text-secondary border-gray-300 hover:bg-gray-50'
              )}
            >
              {priority.iconUrl && (
                <img
                  src={priority.iconUrl}
                  alt=""
                  className="w-4 h-4"
                />
              )}
              {priority.name}
            </button>
          ))}
        </div>
        {filters.priorities.length === 0 && (
          <p className="text-xs text-warning">
            No priorities selected. All priorities will be included.
          </p>
        )}
      </div>

      {members.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-text-secondary">
            Filter by Team Members
            <span className="text-text-muted text-xs ml-1">(optional)</span>
          </label>
          <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
            {members.map(member => (
              <button
                key={member.accountId}
                onClick={() => toggleMember(member.accountId)}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border transition-colors',
                  filters.assigneeFilter.includes(member.accountId)
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-text-secondary border-gray-300 hover:bg-gray-50'
                )}
              >
                {member.displayName}
                {filters.assigneeFilter.includes(member.accountId) && (
                  <X className="w-3 h-3" />
                )}
              </button>
            ))}
          </div>
          {filters.assigneeFilter.length > 0 && (
            <p className="text-xs text-text-muted">
              Showing results for {filters.assigneeFilter.length} selected member(s)
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <Button
            onClick={onGenerateReport}
            disabled={!isReadyToQuery}
            isLoading={isLoading}
            size="lg"
          >
            {isLoading ? 'Fetching from JIRA...' : 'Generate Report'}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={onResetFilters}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        {jqlUsed && (
          <button
            onClick={() => setShowJqlPreview(!showJqlPreview)}
            className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
          >
            Query Preview
            {showJqlPreview ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {showJqlPreview && jqlUsed && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-xs font-mono text-text-secondary mb-2">JQL Query:</p>
          <code className="block text-sm text-text-primary bg-white p-2 rounded border overflow-x-auto">
            {jqlUsed}
          </code>
          {jqlExplanation && jqlExplanation.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-text-secondary mb-1">What this query does:</p>
              <ul className="text-xs text-text-muted space-y-0.5">
                {jqlExplanation.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
