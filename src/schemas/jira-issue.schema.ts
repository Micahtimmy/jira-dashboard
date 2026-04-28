import { z } from 'zod';

export const JiraUserSchema = z.object({
  accountId: z.string(),
  displayName: z.string(),
  emailAddress: z.string().optional(),
  avatarUrls: z.object({
    '48x48': z.string(),
  }),
  active: z.boolean(),
});

export const JiraPrioritySchema = z.object({
  id: z.string(),
  name: z.string(),
  iconUrl: z.string(),
}).nullable();

export const JiraStatusSchema = z.object({
  name: z.string(),
  statusCategory: z.object({
    name: z.string(),
    colorName: z.string(),
  }),
});

export const JiraIssueFieldsSchema = z.object({
  summary: z.string(),
  status: JiraStatusSchema,
  assignee: JiraUserSchema.nullable(),
  priority: JiraPrioritySchema,
  duedate: z.string().nullable(),
  resolutiondate: z.string().nullable(),
  created: z.string(),
  updated: z.string(),
  timespent: z.number().nullable(),
  labels: z.array(z.string()).default([]),
  components: z.array(z.object({ name: z.string() })).default([]),
  issuetype: z.object({
    name: z.string(),
    iconUrl: z.string(),
  }),
  customfield_10016: z.number().nullable().optional(),
});

export const JiraIssueSchema = z.object({
  id: z.string(),
  key: z.string(),
  fields: JiraIssueFieldsSchema,
});

export const JiraPaginatedIssueResponseSchema = z.object({
  startAt: z.number(),
  maxResults: z.number(),
  total: z.number(),
  issues: z.array(JiraIssueSchema).optional().default([]),
});

export type ValidatedJiraIssue = z.infer<typeof JiraIssueSchema>;
export type ValidatedJiraPaginatedResponse = z.infer<typeof JiraPaginatedIssueResponseSchema>;
