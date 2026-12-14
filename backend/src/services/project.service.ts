import { AppError } from "../errors/app-error.js";
import Project from "../models/project.model.js";
import type { CreateProjectInput } from "../types/project.types.js";

export const getProjects = async () => {
  let projects: string[] = ["DevTinder", "Netflix"];
  // let projects: string[] = [];
  if (projects.length === 0) {
    throw new AppError(404, "No projects found");
  }
  return projects;
};

export const createProject = async (data: CreateProjectInput) => {
  return await Project.create(data);
};
