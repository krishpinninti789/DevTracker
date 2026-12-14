export interface CreateProjectInput {
  title: string;
  description: string;
  status?: "planned" | "in-progress" | "completed";
  techStack?: string[];
}
