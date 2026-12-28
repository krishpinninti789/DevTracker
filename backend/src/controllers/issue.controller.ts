import type { NextFunction, Request, Response } from "express";
import * as issueService from "../services/issue.service.js";
import { AppError } from "../errors/app-error.js";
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
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};
