export const PROJECT_STATUSES = [
  "planned",
  "in-progress",
  "completed",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_SORT_FIELDS = ["createdAt", "title"] as const;

export type ProjectSortField = (typeof PROJECT_SORT_FIELDS)[number];
