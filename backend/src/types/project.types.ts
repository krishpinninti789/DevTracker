export interface CreateProjectInput {
  title: string;
  description: string;
  status?: "planned" | "in-progress" | "completed";
  techStack?: string[];
}

export type UpdateProjectInput = Partial<CreateProjectInput>;
