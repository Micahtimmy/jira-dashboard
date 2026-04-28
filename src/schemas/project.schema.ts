import { z } from 'zod';

export const JiraProjectSchema = z.object({
  id: z.string(),
  key: z.string(),
  name: z.string(),
  projectTypeKey: z.string(),
  avatarUrls: z.object({
    '48x48': z.string(),
  }),
});

export const JiraBoardLocationSchema = z.object({
  projectId: z.number(),
  projectKey: z.string(),
  projectName: z.string(),
});

export const JiraBoardSchema = z.object({
  id: z.number(),
  name: z.string(),
  type: z.enum(['scrum', 'kanban', 'simple']),
  location: JiraBoardLocationSchema.optional(),
});

export const JiraPriorityItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  iconUrl: z.string(),
  statusColor: z.string().optional(),
});

export type ValidatedJiraProject = z.infer<typeof JiraProjectSchema>;
export type ValidatedJiraBoard = z.infer<typeof JiraBoardSchema>;
export type ValidatedJiraPriority = z.infer<typeof JiraPriorityItemSchema>;
