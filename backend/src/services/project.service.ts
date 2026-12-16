import type {
  ProjectSortField,
  ProjectStatus,
} from "../constants/project.constants.js";
import { AppError } from "../errors/app-error.js";
import Project from "../models/project.model.js";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../types/project.types.js";
import { escapeRegex } from "../utils/regex.util.js";

export const getProjects = async (
  page: number,
  limit: number,
  filter: { status?: ProjectStatus },
  sortBy: ProjectSortField,
  sortOrder: 1 | -1,
  search?: string,
) => {
  const escapedSearch = search ? escapeRegex(search) : "";
  const searchFilter = search
    ? {
        $or: [
          { title: { $regex: escapedSearch, $options: "i" } },
          { description: { $regex: escapedSearch, $options: "i" } },
        ],
      }
    : {};
  const finalFilter = {
    ...filter,
    ...searchFilter,
  };
  const skip = (page - 1) * limit;
  const [projects, totalProjects] = await Promise.all([
    Project.find(finalFilter)
      .sort({ [sortBy]: sortOrder, _id: sortOrder })
      .skip(skip)
      .limit(limit),
    Project.countDocuments(finalFilter),
  ]);
  return { projects, totalProjects };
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
