import { z } from "zod";
export const createProjectSchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(1000),
  status: z.enum(["planned", "in-progress", "completed"]).optional(),
  techStack: z.array(z.string()).optional(),
});
