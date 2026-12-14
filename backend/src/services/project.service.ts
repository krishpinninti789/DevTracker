import { AppError } from "../errors/app-error.js";
import Project from "../models/project.model.js";
import type { CreateProjectInput } from "../types/project.types.js";

export const getProjects = async () => {
  const projects = await Project.find();
  return projects;
};

export const createProject = async (data: CreateProjectInput) => {
  return await Project.create(data);
};
