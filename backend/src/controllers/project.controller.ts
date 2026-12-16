import type { NextFunction, Response, Request } from "express";
import * as projectService from "../services/project.service.js";
import type { UpdateProjectInput } from "../types/project.types.js";
import { AppError } from "../errors/app-error.js";
import {
  PROJECT_SORT_FIELDS,
  PROJECT_STATUSES,
  type ProjectSortField,
  type ProjectStatus,
} from "../constants/project.constants.js";

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const status = req.query.status;
    const sortBy = req.query.sortBy ?? "createdAt";
    const order = req.query.order ?? "desc";

    const search = req.query.search;
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      throw new AppError(400, "Invalid pagination parameters");
    }

    if (
      status !== undefined &&
      (typeof status !== "string" ||
        !PROJECT_STATUSES.includes(status as ProjectStatus))
    ) {
      throw new AppError(400, "Invalid project status");
    }

    const filter = status ? { status: status as ProjectStatus } : {};

    if (
      typeof sortBy !== "string" ||
      !PROJECT_SORT_FIELDS.includes(sortBy as ProjectSortField)
    ) {
      throw new AppError(400, "Invalid sorting field");
    }

    if (order !== "asc" && order !== "desc") {
      throw new AppError(400, "Invalid sorting order");
    }

    const sortOrder = order === "asc" ? 1 : -1;

    const searchTerm = typeof search === "string" ? search.trim() : undefined;

    const { projects, totalProjects } = await projectService.getProjects(
      page,
      limit,
      filter,
      sortBy as ProjectSortField,
      sortOrder,
      searchTerm,
    );
    const totalPages = Math.ceil(totalProjects / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;
    res.status(200).json({
      success: true,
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
    const project = await projectService.getProjectById(req.params.id);
    res.status(200).json({
      success: true,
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
    const project = await projectService.createProject(req.body);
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
    const updatedProject = await projectService.updateProject(
      req.params.id,
      req.body,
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
    const deletedProject = await projectService.deleteProject(req.params.id);

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
      data: deletedProject,
    });
  } catch (error) {
    next(error);
  }
};
