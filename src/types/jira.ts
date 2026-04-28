export interface JiraProject {
  id: string;
  key: string;
  name: string;
  projectTypeKey: string;
  avatarUrls: { '48x48': string };
}

export interface JiraBoard {
  id: number;
  name: string;
  type: 'scrum' | 'kanban' | 'simple';
  location: {
    projectId: number;
    projectKey: string;
    projectName: string;
  };
}

export interface JiraUser {
  accountId: string;
  displayName: string;
  emailAddress?: string;
  avatarUrls: { '48x48': string };
  active: boolean;
}

export interface JiraPriority {
  id: string;
  name: string;
  description?: string;
  iconUrl: string;
  statusColor?: string;
}

export interface JiraIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    status: {
      name: string;
      statusCategory: { name: string; colorName: string };
    };
    assignee: JiraUser | null;
    priority: {
      id: string;
      name: string;
      iconUrl: string;
    } | null;
    duedate: string | null;
    resolutiondate: string | null;
    created: string;
    updated: string;
    timespent: number | null;
    labels: string[];
    components: { name: string }[];
    issuetype: { name: string; iconUrl: string };
    customfield_10016?: number | null; // story points - common field ID
  };
}

export interface JiraPaginatedResponse<T> {
  startAt: number;
  maxResults: number;
  total: number;
  issues?: T[];
  values?: T[];
}

export interface JiraSprint {
  id: number;
  name: string;
  state: 'active' | 'closed' | 'future';
  startDate?: string;
  endDate?: string;
  originBoardId: number;
}
