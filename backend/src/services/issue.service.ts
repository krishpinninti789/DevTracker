import mongoose from "mongoose";
import type {
  CreateIssueInput,
  GetIssuesQuery,
  UpdateIssueInput,
} from "../types/issue.types.js";
import { verifyProjectAccess } from "./authorization.service.js";
import { getNextIssueNumber } from "./issue-number.service.js";
import Issue from "../models/issue.model.js";
import { AppError } from "../errors/app-error.js";
import {
  validateParentIssue,
  validateIssueHierarchyUpdate,
} from "./issue-validation.service.js";
import type { IssueType, IssueStatus } from "../constants/issue.constants.js";
import { escapeRegex } from "../utils/regex.util.js";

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

export const getIssues = async (
  projectId: string,
  userId: string,
  page: number,
  limit: number,
  filter: {
    type?: IssueType;
    status?: IssueStatus;
    assigneeId?: string;
  },
  sortBy: GetIssuesQuery["sortBy"],
  sortOrder: 1 | -1,
  search?: string,
) => {
  const project = await verifyProjectAccess(projectId, userId);

  const escapedSearch = search ? escapeRegex(search) : "";

  const searchFilter = search
    ? {
        $or: [
          { issueKey: { $regex: escapedSearch, $options: "i" } },
          { title: { $regex: escapedSearch, $options: "i" } },
        ],
      }
    : {};

  const finalFilter = {
    projectId: project._id,
    ...filter,
    ...searchFilter,
  };

  const skip = (page - 1) * limit;

  const [issues, totalIssues] = await Promise.all([
    Issue.find(finalFilter)
      .sort({ [sortBy]: sortOrder, _id: sortOrder })
      .skip(skip)
      .limit(limit),

    Issue.countDocuments(finalFilter),
  ]);

  return { issues, totalIssues };
};

export const getIssueById = async (
  projectId: string,
  issueId: string,
  userId: string,
) => {
  // 1. Verify user has access to the project
  const project = await verifyProjectAccess(projectId, userId);

  // 2. Validate issue ID
  if (!/^[a-f\d]{24}$/i.test(issueId)) {
    throw new AppError(400, "Invalid issue ID");
  }

  // 3. Find issue within the project
  const issue = await Issue.findOne({
    _id: issueId,
    projectId: project._id,
  });

  // 4. Handle issue not found
  if (!issue) {
    throw new AppError(404, "Issue not found");
  }

  return issue;
};

export const updateIssue = async (
  projectId: string,
  issueId: string,
  userId: string,
  data: UpdateIssueInput,
) => {
  // 1. Verify user has access to the project
  const project = await verifyProjectAccess(projectId, userId);

  // 2. Validate issue ID
  if (!/^[a-f\d]{24}$/i.test(issueId)) {
    throw new AppError(400, "Invalid issue ID");
  }

  const hierarchyUpdates: {
    type?: IssueType;
    parentIssueId?: string | null;
  } = {};

  if (data.type !== undefined) {
    hierarchyUpdates.type = data.type;
  }

  if (data.parentIssueId !== undefined) {
    hierarchyUpdates.parentIssueId = data.parentIssueId;
  }

  if (Object.keys(hierarchyUpdates).length > 0) {
    await validateIssueHierarchyUpdate(issueId, project._id, hierarchyUpdates);
  }

  // 4. Prepare update data
  const updateData = { ...data };

  // 5. Update issue and return the updated document
  const updatedIssue = await Issue.findOneAndUpdate(
    {
      _id: issueId,
      projectId: project._id,
    },
    {
      $set: updateData,
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!updatedIssue) {
    throw new AppError(404, "Issue not found");
  }

  return updatedIssue;
};

export const deleteIssue = async (
  projectId: string,
  issueId: string,
  userId: string,
) => {
  // 1. Verify user has access to the project
  const project = await verifyProjectAccess(projectId, userId);

  // 2. Validate issue ID
  if (!/^[a-f\d]{24}$/i.test(issueId)) {
    throw new AppError(400, "Invalid issue ID");
  }

  const session = await mongoose.startSession();

  let deletedIssueCount = 0;
  let deletedIssueKey = "";

  try {
    await session.withTransaction(async () => {
      // 3. Find the issue to be deleted
      const issue = await Issue.findOne({
        _id: issueId,
        projectId: project._id,
      }).session(session);

      if (!issue) {
        throw new AppError(404, "Issue not found");
      }

      deletedIssueKey = issue.issueKey;

      // 4. Collect all descendant issue IDs
      const issueIdsToDelete: string[] = [issue._id.toString()];

      let currentLevelIds: string[] = [issue._id.toString()];

      while (currentLevelIds.length > 0) {
        const children = await Issue.find({
          projectId: project._id,
          parentIssueId: { $in: currentLevelIds },
        })
          .select("_id")
          .session(session)
          .lean();

        const childIds = children.map((child) => child._id.toString());

        issueIdsToDelete.push(...childIds);

        currentLevelIds = childIds;
      }

      // 5. Delete the issue and all its descendants
      const result = await Issue.deleteMany({
        _id: { $in: issueIdsToDelete },
        projectId: project._id,
      }).session(session);

      deletedIssueCount = result.deletedCount;
    });
  } finally {
    await session.endSession();
  }

  return {
    deletedIssueKey,
    deletedIssueCount,
  };
};
