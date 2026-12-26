import type { Types } from "mongoose";

export interface CreateProjectInput {
  title: string;
  description: string;
  status?: "planned" | "in-progress" | "completed";
  techStack?: string[];
  organizationId: Types.ObjectId;
}

export type UpdateProjectInput = Partial<
  Omit<CreateProjectInput, "organizationId">
>;
