import type { NextFunction, Response, Request } from "express";
import * as projectService from "../services/project.service.js";

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const projects = await projectService.getProjects();
  res.status(200).json({
    success: true,
    data: projects,
  });
};
