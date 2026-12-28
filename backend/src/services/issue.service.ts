import mongoose from "mongoose";
import type { CreateIssueInput } from "../types/issue.types.js";
import { verifyProjectAccess } from "./authorization.service.js";
import { getNextIssueNumber } from "./issue-number.service.js";
import Issue from "../models/issue.model.js";
import { AppError } from "../errors/app-error.js";
import { validateParentIssue } from "./issue-validation.service.js";

export const createIssue = async (
  data: CreateIssueInput,
  projectId: string,
  userId: string,
) => {
  // 1. Verify project access
  const project = await verifyProjectAccess(projectId, userId);

  // Validate parent-child relationship before starting the transaction.
  if (data.parentIssueId) {
    await validateParentIssue(data.parentIssueId, project._id, data.type);
  }

  // 2. Start transaction
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(async () => {
      // 3. Generate the next issue number
      const issueNumber = await getNextIssueNumber(project._id, session);

      // 4. Generate issue key
      const issueKey = `${project.projectKey}-${issueNumber}`;

      // 5. Create issue
      const [createdIssue] = await Issue.create(
        [
          {
            projectId: project._id,
            issueNumber,
            issueKey,
            type: data.type,
            parentIssueId: data.parentIssueId
              ? new mongoose.Types.ObjectId(data.parentIssueId)
              : null,
            title: data.title,
            description: data.description ?? "",
            priority: data.priority ?? "MEDIUM",
            reporterId: new mongoose.Types.ObjectId(userId),
            assigneeId: null,
            storyPoints: data.storyPoints ?? null,
            dueDate: null,
            status: "BACKLOG",
          },
        ],
        { session },
      );

      if (!createdIssue) {
        throw new AppError(500, "Failed to create issue");
      }

      return createdIssue;
    });
  } finally {
    await session.endSession();
  }
};
