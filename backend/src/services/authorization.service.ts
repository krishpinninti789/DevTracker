import { Types, type ClientSession } from "mongoose";
import OrganizationMember from "../models/organization-member.model.js";
import Project from "../models/project.model.js";
import { AppError } from "../errors/app-error.js";

export const verifyOrganizationMembership = async (
  organizationId: string | Types.ObjectId,
  userId: string,
  session?: ClientSession,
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

export const verifyProjectAccess = async (
  projectId: string | Types.ObjectId,
  userId: string,
  session?: ClientSession,
) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  await verifyOrganizationMembership(project.organizationId, userId);

  return project;
};
