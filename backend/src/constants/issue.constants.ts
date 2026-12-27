export const ISSUE_TYPES = ["EPIC", "STORY", "TASK", "SUBTASK", "BUG"] as const;

export type IssueType = (typeof ISSUE_TYPES)[number];

export const ISSUE_STATUSES = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "IN_REVIEW",
  "TESTING",
  "DONE",
  "RELEASED",
  "CLOSED",
] as const;

export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const ISSUE_PRIORITIES = [
  "LOWEST",
  "LOW",
  "MEDIUM",
  "HIGH",
  "HIGHEST",
] as const;

export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];

export const ISSUE_HIERARCHY: Record<IssueType, readonly IssueType[]> = {
  EPIC: ["STORY", "TASK", "BUG"],
  STORY: ["TASK", "BUG", "SUBTASK"],
  TASK: ["SUBTASK"],
  BUG: ["SUBTASK"],
  SUBTASK: [],
};
