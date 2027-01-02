import type { NextFunction, Response, Request } from "express";
import * as projectService from "../services/project.service.js";
import type { UpdateProjectInput } from "../types/project.types.js";
import { AppError } from "../errors/app-error.js";
import { getProjectsQuerySchema } from "../validations/project.validation.js";

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const queryResult = getProjectsQuerySchema.safeParse(req.query);

    if (!queryResult.success) {
      throw new AppError(
        400,
        queryResult.error.issues[0]?.message ?? "Invalid query parameters",
      );
    }

    const {
      page,
      limit,
      status,
      sortBy,
      order,
      search: searchTerm,
      organizationId,
    } = queryResult.data;

    const sortOrder = order === "asc" ? 1 : -1;

    const filter = status ? { status } : {};
    const { userId } = req.auth!;
    const { projects, totalProjects } = await projectService.getProjects(
      organizationId,
      userId,
      page,
      limit,
      filter,
      sortBy,
      sortOrder,
      searchTerm,
    );
    const totalPages = Math.ceil(totalProjects / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;
    res.status(200).json({
      success: true,
      message: "Projects fetched successfully",
      data: projects,
      pagination: {
        currentPage: page,
        limit,
        totalProjects,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectByID = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId } = req.auth!;
    const project = await projectService.getProjectById(req.params.id, userId);
    res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId } = req.auth!;
    const project = await projectService.createProject(req.body, userId);
    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (
  req: Request<{ id: string }, unknown, UpdateProjectInput>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId } = req.auth!;
    const updatedProject = await projectService.updateProject(
      req.params.id,
      req.body,
      userId,
    );
    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: updatedProject,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId } = req.auth!;
    const deletedProject = await projectService.deleteProject(
      req.params.id,
      userId,
    );

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
      data: deletedProject,
    });
  } catch (error) {
    next(error);
  }
};
