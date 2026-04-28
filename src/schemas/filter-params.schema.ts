import { z } from 'zod';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const FilterParamsSchema = z.object({
  projectKey: z.string().min(1, 'Project key is required'),
  dateFrom: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD format'),
  dateTo: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD format'),
  priorities: z.string().optional().default(''),
  boardId: z.string().optional().transform((val) => val ? parseInt(val, 10) : undefined),
  assigneeFilter: z.string().optional().default(''),
  startAt: z.string().optional().default('0').transform((val) => parseInt(val, 10)),
  maxResults: z.string().optional().default('50').transform((val) => {
    const num = parseInt(val, 10);
    return Math.min(num, 100);
  }),
}).refine((data) => {
  const from = new Date(data.dateFrom);
  const to = new Date(data.dateTo);
  return to >= from;
}, {
  message: 'dateTo must be greater than or equal to dateFrom',
  path: ['dateTo'],
});

export type ValidatedFilterParams = z.infer<typeof FilterParamsSchema>;
