import type { Types } from "mongoose";
import type {
  ProjectSortField,
  ProjectStatus,
} from "../constants/project.constants.js";
import { AppError } from "../errors/app-error.js";
import OrganizationMember from "../models/organization-member.model.js";
import Project from "../models/project.model.js";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../types/project.types.js";
import { escapeRegex } from "../utils/regex.util.js";
import mongoose from "mongoose";
import Counter from "../models/counter.model.js";

// Private helper
const verifyOrganizationMembership = async (
  organizationId: string | Types.ObjectId,
  userId: string,
) => {
  const membership = await OrganizationMember.findOne({
    organizationId,
    userId,
  });

  if (!membership) {
    throw new AppError(403, "You are not a member of this organization");
  }

  return membership;
};

export const getProjects = async (
  organizationId: string,
  userId: string,
  page: number,
  limit: number,
  filter: { status?: ProjectStatus },
  sortBy: ProjectSortField,
  sortOrder: 1 | -1,
  search?: string,
) => {
  await verifyOrganizationMembership(organizationId, userId);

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
    organizationId,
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

export const createProject = async (
  data: CreateProjectInput,
  userId: string,
) => {
  const session = await mongoose.startSession();

  try {
    const project = await session.withTransaction(async () => {
      // 1. Verify organization membership
      await verifyOrganizationMembership(data.organizationId, userId);

      // 2. Create project
      const [createdProject] = await Project.create(
        [
          {
            ...data,
            userId,
          },
        ],
        { session },
      );
      // 3. Initialize its issue counter
      await Counter.create(
        [
          {
            projectId: createdProject!._id,
            lastIssueNumber: 0,
          },
        ],
        { session },
      );

      return createdProject;
    });

    return project;
  } finally {
    await session.endSession();
  }
};

export const getProjectById = async (id: string, userId: string) => {
  const project = await Project.findById(id);

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  await verifyOrganizationMembership(project.organizationId, userId);

  return project;
};

export const updateProject = async (
  id: string,
  data: UpdateProjectInput,
  userId: string,
) => {
  const project = await getProjectById(id, userId);

  const updatedProject = await Project.findByIdAndUpdate(project._id, data, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!updatedProject) {
    throw new AppError(404, "Project not found");
  }

  return updatedProject;
};

export const deleteProject = async (id: string, userId: string) => {
  const project = await getProjectById(id, userId);

  const deletedProject = await Project.findByIdAndDelete(project._id);

  if (!deletedProject) {
    throw new AppError(404, "Project not found");
  }

  return deletedProject;
};
