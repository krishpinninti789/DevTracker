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
