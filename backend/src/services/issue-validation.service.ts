import { Types } from "mongoose";
import Issue from "../models/issue.model.js";
import { AppError } from "../errors/app-error.js";
import { ISSUE_HIERARCHY } from "../constants/issue.constants.js";
import type { IssueType } from "../constants/issue.constants.js";

export const validateParentIssue = async (
  parentIssueId: string | Types.ObjectId,
  projectId: string | Types.ObjectId,
  childType: IssueType,
) => {
  const parentIssue = await Issue.findOne({
    _id: parentIssueId,
    projectId,
  });

  if (!parentIssue) {
    throw new AppError(404, "Parent issue not found in this project");
  }

  const allowedChildTypes = ISSUE_HIERARCHY[parentIssue.type];

  if (!allowedChildTypes.includes(childType)) {
    throw new AppError(
      400,
      `${childType} cannot be created under ${parentIssue.type}`,
    );
  }

  return parentIssue;
};

export const validateIssueHierarchyUpdate = async (
  issueId: string | Types.ObjectId,
  projectId: string | Types.ObjectId,
  updates: {
    type?: IssueType;
    parentIssueId?: string | null;
  },
) => {
  // 1. Find the existing issue
  const issue = await Issue.findOne({
    _id: issueId,
    projectId,
  });

  if (!issue) {
    throw new AppError(404, "Issue not found");
  }

  // Determine the effective values after the update
  const updatedType = updates.type ?? issue.type;

  const parentChanged = Object.prototype.hasOwnProperty.call(
    updates,
    "parentIssueId",
  );

  const updatedParentId = parentChanged
    ? updates.parentIssueId
    : (issue.parentIssueId?.toString() ?? null);

  // 2. Validate the new parent
  if (updatedParentId) {
    // Reuse existing parent validation
    const parentIssue = await validateParentIssue(
      updatedParentId,
      projectId,
      updatedType,
    );

    // 3. Prevent self-parenting and circular hierarchy
    let currentParentId: Types.ObjectId | null =
      parentIssue._id as Types.ObjectId;

    while (currentParentId) {
      if (currentParentId.toString() === issue._id.toString()) {
        throw new AppError(400, "Circular issue hierarchy is not allowed");
      }

      const ancestor: {
        parentIssueId?: Types.ObjectId | null;
      } | null = await Issue.findOne({
        _id: currentParentId,
        projectId,
      }).select("parentIssueId");

      currentParentId = ancestor?.parentIssueId ?? null;
    }
  }

  // 4. Validate existing children if issue type changes
  if (updates.type && updates.type !== issue.type) {
    const existingChildren = await Issue.find({
      parentIssueId: issue._id,
      projectId,
    }).select("type");

    const allowedChildTypes = ISSUE_HIERARCHY[updatedType];

    const hasInvalidChild = existingChildren.some(
      (child) => !allowedChildTypes.includes(child.type),
    );

    if (hasInvalidChild) {
      throw new AppError(
        400,
        `Cannot change issue type to ${updatedType} because existing children are incompatible`,
      );
    }
  }

  return issue;
};
