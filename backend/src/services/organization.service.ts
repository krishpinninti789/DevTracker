import mongoose from "mongoose";
import { generateOrgSlug } from "../utils/organization.util.js";
import Organization from "../models/organization.model.js";
import OrganizationMember from "../models/organization-member.model.js";
import { AppError } from "../errors/app-error.js";

export const createOrganization = async (name: string, userId: string) => {
  const session = await mongoose.startSession();
  try {
    let organization;
    await session.withTransaction(async () => {
      const slug = generateOrgSlug(name);
      const [createdOrganization] = await Organization.create(
        [
          {
            name,
            slug,
            createdBy: userId,
          },
        ],
        {
          session,
        },
      );
      if (!createdOrganization) {
        throw new AppError(500, "Failed to create organization");
      }
      await OrganizationMember.create(
        [
          {
            organizationId: createdOrganization._id,
            userId,
            role: "OWNER",
          },
        ],
        { session },
      );
      organization = createdOrganization;
    });
    return organization;
  } finally {
    await session.endSession();
  }
};

export const getOrganizations = async (userId: string) => {
  const memberships = await OrganizationMember.find({
    userId,
  }).populate({
    path: "organizationId",
    select: "name slug createdBy createdAt updatedAt",
  });

  return memberships;
};

export const getOrganizationBySlug = async (
  userId: string,
  organizationSlug: string,
) => {
  const organization = await Organization.findOne({
    slug: organizationSlug,
  }).select("name slug createdBy createdAt updatedAt");

  if (!organization) {
    throw new AppError(404, "Organization not found");
  }

  const membership = await OrganizationMember.findOne({
    userId,
    organizationId: organization._id,
  });

  if (!membership) {
    throw new AppError(403, "Access denied");
  }

  return organization;
};
