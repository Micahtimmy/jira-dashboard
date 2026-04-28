import type { JiraProject, JiraBoard, JiraPriority, JiraUser, JiraIssue } from '@/types/jira';

export const DEMO_PROJECTS: JiraProject[] = [
  {
    id: '10001',
    key: 'PLAT',
    name: 'Platform Engineering',
    projectTypeKey: 'software',
    avatarUrls: { '48x48': '' },
  },
  {
    id: '10002',
    key: 'MOBILE',
    name: 'Mobile App',
    projectTypeKey: 'software',
    avatarUrls: { '48x48': '' },
  },
  {
    id: '10003',
    key: 'DATA',
    name: 'Data Pipeline',
    projectTypeKey: 'software',
    avatarUrls: { '48x48': '' },
  },
  {
    id: '10004',
    key: 'WEB',
    name: 'Web Frontend',
    projectTypeKey: 'software',
    avatarUrls: { '48x48': '' },
  },
];

export const DEMO_BOARDS: JiraBoard[] = [
  {
    id: 1,
    name: 'Platform Core Team',
    type: 'scrum',
    location: { projectId: 10001, projectKey: 'PLAT', projectName: 'Platform Engineering' },
  },
  {
    id: 2,
    name: 'Platform Infrastructure',
    type: 'kanban',
    location: { projectId: 10001, projectKey: 'PLAT', projectName: 'Platform Engineering' },
  },
  {
    id: 3,
    name: 'Mobile iOS Team',
    type: 'scrum',
    location: { projectId: 10002, projectKey: 'MOBILE', projectName: 'Mobile App' },
  },
  {
    id: 4,
    name: 'Mobile Android Team',
    type: 'scrum',
    location: { projectId: 10002, projectKey: 'MOBILE', projectName: 'Mobile App' },
  },
  {
    id: 5,
    name: 'Data Engineering',
    type: 'kanban',
    location: { projectId: 10003, projectKey: 'DATA', projectName: 'Data Pipeline' },
  },
  {
    id: 6,
    name: 'Web Core',
    type: 'scrum',
    location: { projectId: 10004, projectKey: 'WEB', projectName: 'Web Frontend' },
  },
];

export const DEMO_PRIORITIES: JiraPriority[] = [
  { id: '1', name: 'Highest', iconUrl: '', statusColor: '#d32f2f' },
  { id: '2', name: 'High', iconUrl: '', statusColor: '#ff5722' },
  { id: '3', name: 'Medium', iconUrl: '', statusColor: '#ff9800' },
  { id: '4', name: 'Low', iconUrl: '', statusColor: '#2196f3' },
  { id: '5', name: 'Lowest', iconUrl: '', statusColor: '#607d8b' },
];

export const DEMO_USERS: JiraUser[] = [
  { accountId: 'user-001', displayName: 'Sarah Chen', emailAddress: 'sarah.chen@example.com', avatarUrls: { '48x48': '' }, active: true },
  { accountId: 'user-002', displayName: 'Marcus Johnson', emailAddress: 'marcus.j@example.com', avatarUrls: { '48x48': '' }, active: true },
  { accountId: 'user-003', displayName: 'Emily Rodriguez', emailAddress: 'emily.r@example.com', avatarUrls: { '48x48': '' }, active: true },
  { accountId: 'user-004', displayName: 'David Kim', emailAddress: 'david.kim@example.com', avatarUrls: { '48x48': '' }, active: true },
  { accountId: 'user-005', displayName: 'Alex Thompson', emailAddress: 'alex.t@example.com', avatarUrls: { '48x48': '' }, active: true },
  { accountId: 'user-006', displayName: 'Priya Patel', emailAddress: 'priya.p@example.com', avatarUrls: { '48x48': '' }, active: true },
  { accountId: 'user-007', displayName: 'James Wilson', emailAddress: 'james.w@example.com', avatarUrls: { '48x48': '' }, active: true },
  { accountId: 'user-008', displayName: 'Lisa Wang', emailAddress: 'lisa.wang@example.com', avatarUrls: { '48x48': '' }, active: true },
];

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDateISO(date: Date): string {
  return date.toISOString().split('T')[0];
}

function generateIssue(
  index: number,
  projectKey: string,
  user: JiraUser | null,
  priority: JiraPriority,
  dateFrom: Date,
  dateTo: Date
): JiraIssue {
  const resolutionDate = randomDate(dateFrom, dateTo);
  const hasDueDate = Math.random() > 0.15; // 85% have due dates

  let dueDate: Date | null = null;
  if (hasDueDate) {
    const daysBeforeResolution = Math.floor(Math.random() * 14) - 5; // -5 to +9 days
    dueDate = new Date(resolutionDate);
    dueDate.setDate(dueDate.getDate() - daysBeforeResolution);
  }

  const summaries = [
    'Implement user authentication flow',
    'Fix memory leak in data processor',
    'Update API documentation',
    'Refactor database queries for performance',
    'Add unit tests for payment module',
    'Configure CI/CD pipeline',
    'Migrate to new logging framework',
    'Implement caching layer',
    'Fix race condition in async handler',
    'Add error boundary to React components',
    'Upgrade dependencies to latest versions',
    'Implement retry logic for API calls',
    'Add monitoring dashboards',
    'Fix timezone handling in reports',
    'Implement data export feature',
    'Add input validation for forms',
    'Fix CSS layout issues on mobile',
    'Implement search functionality',
    'Add pagination to list views',
    'Fix security vulnerability in auth',
    'Implement feature flags system',
    'Add A/B testing framework',
    'Fix broken unit tests',
    'Implement webhook handlers',
    'Add rate limiting to API',
  ];

  return {
    id: `${10000 + index}`,
    key: `${projectKey}-${100 + index}`,
    fields: {
      summary: summaries[index % summaries.length],
      status: {
        name: 'Done',
        statusCategory: { name: 'Done', colorName: 'green' },
      },
      assignee: user,
      priority: {
        id: priority.id,
        name: priority.name,
        iconUrl: priority.iconUrl,
      },
      duedate: dueDate ? formatDateISO(dueDate) : null,
      resolutiondate: resolutionDate.toISOString(),
      created: new Date(resolutionDate.getTime() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString(),
      updated: resolutionDate.toISOString(),
      timespent: Math.floor(Math.random() * 28800),
      labels: [],
      components: [],
      issuetype: { name: 'Task', iconUrl: '' },
    },
  };
}

export function generateDemoIssues(
  projectKey: string,
  dateFrom: Date,
  dateTo: Date,
  priorities: string[],
  boardId?: number
): JiraIssue[] {
  const issues: JiraIssue[] = [];

  // Define user contributions (some users more productive than others)
  const userDistribution = [
    { user: DEMO_USERS[0], weight: 18 }, // Sarah - top performer
    { user: DEMO_USERS[1], weight: 14 }, // Marcus - strong
    { user: DEMO_USERS[2], weight: 12 }, // Emily - solid
    { user: DEMO_USERS[3], weight: 10 }, // David - average
    { user: DEMO_USERS[4], weight: 8 },  // Alex - average
    { user: DEMO_USERS[5], weight: 7 },  // Priya - learning
    { user: DEMO_USERS[6], weight: 5 },  // James - part-time
    { user: DEMO_USERS[7], weight: 4 },  // Lisa - new
    { user: null, weight: 2 },           // Unassigned
  ];

  // Filter by board (simulate team filtering)
  let filteredUsers = userDistribution;
  if (boardId === 1) {
    filteredUsers = userDistribution.slice(0, 4);
  } else if (boardId === 2) {
    filteredUsers = userDistribution.slice(4, 8);
  }

  const activePriorities = priorities.length > 0
    ? DEMO_PRIORITIES.filter(p => priorities.includes(p.name))
    : DEMO_PRIORITIES;

  // Priority distribution (more medium tasks, fewer extreme)
  const priorityWeights: Record<string, number> = {
    'Highest': 5,
    'High': 20,
    'Medium': 45,
    'Low': 25,
    'Lowest': 5,
  };

  let issueIndex = 0;

  for (const { user, weight } of filteredUsers) {
    const numIssues = weight + Math.floor(Math.random() * 5) - 2;

    for (let i = 0; i < numIssues; i++) {
      // Pick a priority weighted by distribution
      let priority = activePriorities[Math.floor(Math.random() * activePriorities.length)];
      const rand = Math.random() * 100;
      let cumulative = 0;
      for (const p of activePriorities) {
        cumulative += priorityWeights[p.name] || 20;
        if (rand < cumulative) {
          priority = p;
          break;
        }
      }

      issues.push(generateIssue(issueIndex++, projectKey, user, priority, dateFrom, dateTo));
    }
  }

  return issues;
}

export const DEMO_MODE_ENABLED = !process.env.JIRA_API_TOKEN || process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
