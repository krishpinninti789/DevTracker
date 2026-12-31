import type { z } from "zod";
import type {
  createIssueSchema,
  getIssuesQuerySchema,
  updateIssueSchema,
} from "../validations/issue.validation.js";

export type CreateIssueInput = z.infer<typeof createIssueSchema>;

export type GetIssuesQuery = z.infer<typeof getIssuesQuerySchema>;

export type UpdateIssueInput = z.infer<typeof updateIssueSchema>;
