import { z } from "zod";
import {
  ISSUE_TYPES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
} from "../constants/issue.constants.js";
import { queryInteger } from "../utils/validation.util.js";

export const createIssueSchema = z.object({
  type: z.enum(ISSUE_TYPES),

  title: z.string().trim().min(3).max(200),

  description: z.string().trim().optional(),

  priority: z.enum(ISSUE_PRIORITIES).optional(),

  parentIssueId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid parent issue ID")
    .optional(),

  storyPoints: z.number().min(0).optional(),
});

export const getIssuesQuerySchema = z.object({
  page: queryInteger(1),

  limit: queryInteger(10, 100),

  type: z.enum(ISSUE_TYPES).optional(),

  status: z.enum(ISSUE_STATUSES).optional(),

  assigneeId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid assignee ID")
    .optional(),

  search: z.string().trim().max(100).optional(),

  sortBy: z
    .enum(["createdAt", "updatedAt", "issueNumber"])
    .default("createdAt"),

  order: z.enum(["asc", "desc"]).default("desc"),
});

export const updateIssueSchema = createIssueSchema
  .partial()
  .extend({
    status: z.enum(ISSUE_STATUSES).optional(),

    parentIssueId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, "Invalid parent issue ID")
      .nullable()
      .optional(),

    assigneeId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, "Invalid assignee ID")
      .nullable()
      .optional(),

    storyPoints: z.number().min(0).nullable().optional(),

    dueDate: z.coerce.date().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
