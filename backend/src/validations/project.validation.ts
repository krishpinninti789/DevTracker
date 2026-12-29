import { z } from "zod";
import {
  PROJECT_SORT_FIELDS,
  PROJECT_STATUSES,
} from "../constants/project.constants.js";
export const createProjectSchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(1000),
  status: z.enum(["planned", "in-progress", "completed"]).optional(),
  techStack: z.array(z.string()).optional(),
  organizationId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid organization ID"),
  projectKey: z
    .string()
    .trim()
    .toUpperCase()
    .min(2)
    .max(10)
    .regex(/^[A-Z0-9]+$/, "Project key must contain only letters and numbers"),
});

export const updateProjectSchema = createProjectSchema
  .omit({ organizationId: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const queryInteger = (defaultValue: number, maxValue?: number) =>
  z.preprocess(
    (value) => {
      if (value === undefined) return defaultValue;

      if (typeof value === "string" && value.trim() !== "") {
        return Number(value);
      }

      return value;
    },
    z
      .number()
      .int()
      .min(1)
      .max(maxValue ?? Number.MAX_SAFE_INTEGER),
  );

export const getProjectsQuerySchema = z.object({
  page: queryInteger(1),

  limit: queryInteger(10, 100),

  status: z.enum(PROJECT_STATUSES).optional(),

  sortBy: z.enum(PROJECT_SORT_FIELDS).default("createdAt"),

  order: z.enum(["asc", "desc"]).default("desc"),

  search: z.preprocess((value) => {
    if (typeof value !== "string") return value;

    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  }, z.string().max(100, "Search cannot exceed 100 characters").optional()),

  organizationId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid organization ID"),
});
