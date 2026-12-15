export const PROJECT_STATUSES = [
  "planned",
  "in-progress",
  "completed",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
