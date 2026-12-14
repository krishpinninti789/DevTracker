import { AppError } from "../errors/app-error.js";
import Project from "../models/project.model.js";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../types/project.types.js";

export const getProjects = async () => {
  const projects = await Project.find();
  return projects;
};

export const createProject = async (data: CreateProjectInput) => {
  return await Project.create(data);
};

export const getProjectById = async (id: string) => {
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError(404, "Project not found");
  }
  return project;
};

export const updateProject = async (id: string, data: UpdateProjectInput) => {
  const updatedProject = await Project.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!updatedProject) {
    throw new AppError(404, "Project not found");
  }

  return updatedProject;
};

export const deleteProject = async (id: string) => {
  const deletedProject = await Project.findByIdAndDelete(id);

  if (!deletedProject) {
    throw new AppError(404, "Project not found");
  }

  return deletedProject;
};
