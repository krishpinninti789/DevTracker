import type { z } from "zod";
import type {
  createIssueSchema,
  getIssuesQuerySchema,
} from "../validations/issue.validation.js";

export type CreateIssueInput = z.infer<typeof createIssueSchema>;

export type GetIssuesQuery = z.infer<typeof getIssuesQuerySchema>;
