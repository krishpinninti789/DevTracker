import type { z } from "zod";
import type { createIssueSchema } from "../validations/issue.validation.js";

export type CreateIssueInput = z.infer<typeof createIssueSchema>;
