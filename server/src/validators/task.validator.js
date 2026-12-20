import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/task.model.js';

const dueDateField = z.preprocess(
  (val) => (val === '' ? null : val),
  z.union([z.coerce.date(), z.null()]).optional()
);

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(160, 'Title cannot exceed 160 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional()
    .default(''),
  priority: z.enum(TASK_PRIORITIES).optional().default('Medium'),
  status: z.enum(TASK_STATUSES).optional().default('To Do'),
  dueDate: dueDateField,
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title cannot be empty')
      .max(160, 'Title cannot exceed 160 characters')
      .optional(),
    description: z.string().trim().max(2000, 'Description cannot exceed 2000 characters').optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    status: z.enum(TASK_STATUSES).optional(),
    dueDate: dueDateField,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const taskIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid task ID format'),
});

export const listTasksQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  view: z.enum(['all', 'today', 'upcoming', 'completed', 'overdue']).optional().default('all'),
  sortBy: z.enum(['dueDate', 'createdAt']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
});
