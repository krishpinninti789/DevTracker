import { z } from "zod";
import { ISSUE_TYPES, ISSUE_PRIORITIES } from "../constants/issue.constants.js";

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
