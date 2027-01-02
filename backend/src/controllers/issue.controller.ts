import type { NextFunction, Request, Response } from "express";
import * as issueService from "../services/issue.service.js";
import { AppError } from "../errors/app-error.js";
import {
  getIssuesQuerySchema,
  updateIssueSchema,
} from "../validations/issue.validation.js";
import type { IssueType, IssueStatus } from "../constants/issue.constants.js";

export const createIssue = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { projectId } = req.params;

    if (typeof projectId !== "string") {
      throw new AppError(400, "Invalid project ID");
    }

    const issue = await issueService.createIssue(
      req.body,
      projectId,
      req.auth!.userId,
    );

    res.status(201).json({
      success: true,
      message: "Issue created successfully",
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

export const getIssues = async (
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const queryResult = getIssuesQuerySchema.safeParse(req.query);

    if (!queryResult.success) {
      throw new AppError(
        400,
        queryResult.error.issues[0]?.message ?? "Invalid query parameters",
      );
    }

    const {
      page,
      limit,
      type,
      status,
      assigneeId,
      sortBy,
      order,
      search: searchTerm,
    } = queryResult.data;

    const sortOrder = order === "asc" ? 1 : -1;

    const filter: {
      type?: IssueType;
      status?: IssueStatus;
      assigneeId?: string;
    } = {};

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (assigneeId) filter.assigneeId = assigneeId;

    const { userId } = req.auth!;

    const { issues, totalIssues } = await issueService.getIssues(
      req.params.projectId,
      userId,
      page,
      limit,
      filter,
      sortBy,
      sortOrder,
      searchTerm,
    );

    const totalPages = Math.ceil(totalIssues / limit);

    res.status(200).json({
      success: true,
      message: "Issues fetched successfully",
      data: issues,
      pagination: {
        currentPage: page,
        limit,
        totalIssues,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getIssueById = async (
  req: Request<{ projectId: string; issueId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { projectId, issueId } = req.params;

    const issue = await issueService.getIssueById(
      projectId,
      issueId,
      req.auth!.userId,
    );

    res.status(200).json({
      success: true,
      message: "Issue fetched successfully",
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

export const updateIssue = async (
  req: Request<{ projectId: string; issueId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { projectId, issueId } = req.params;

    const bodyResult = updateIssueSchema.safeParse(req.body);

    if (!bodyResult.success) {
      throw new AppError(
        400,
        bodyResult.error.issues[0]?.message ?? "Invalid issue data",
      );
    }

    const updatedIssue = await issueService.updateIssue(
      projectId,
      issueId,
      req.auth!.userId,
      bodyResult.data,
    );

    res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      data: updatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteIssue = async (
  req: Request<{ projectId: string; issueId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { projectId, issueId } = req.params;

    const result = await issueService.deleteIssue(
      projectId,
      issueId,
      req.auth!.userId,
    );

    res.status(200).json({
      success: true,
      message: "Issue deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
