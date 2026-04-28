export interface ProcessedIssue {
  key: string;
  summary: string;
  assigneeName: string;
  assigneeId: string | null;
  priority: string;
  priorityWeight: number;
  dueDate: Date | null;
  resolutionDate: Date | null;
  hasDueDate: boolean;
  isOnTime: boolean | null;
  isLate: boolean | null;
  delayDays: number | null;
  status: string;
  issueKey: string;
}

export interface ContributorStats {
  assigneeId: string | null;
  name: string;
  totalCompleted: number;
  onTime: number;
  late: number;
  noDueDate: number;
  onTimeRate: number | null;
  priorityCounts: Record<string, number>; // Dynamic priority counts
  weightedScore: number;
  avgDelayDays: number | null;
  avgEarlyDays: number | null;
  riskFlags: RiskFlag[];
  issues: ProcessedIssue[];
}

export interface RiskFlag {
  type: 'HIGH_LATE_RATE' | 'ALL_TASKS_MISSING_DUE_DATE' | 'ZERO_HIGH_PRIORITY' | 'CONSISTENTLY_LATE' | 'LOW_OUTPUT';
  severity: 'warning' | 'critical';
  message: string;
}

export interface TeamSummary {
  totalIssues: number;
  totalOnTime: number;
  totalLate: number;
  totalNoDueDate: number;
  teamOnTimeRate: number | null;
  topContributor: string;
  mostReliable: string | null;
  mostAtRisk: string | null;
  generatedAt: Date;
  filters: AppliedFilters;
}

export interface AppliedFilters {
  projectKey: string;
  projectName: string;
  boardId?: number;
  boardName?: string;
  dateFrom: string;
  dateTo: string;
  priorities: string[];
}

export interface PriorityConfig {
  id: string;
  name: string;
  weight: number;
  color: string;
  iconUrl?: string;
}
