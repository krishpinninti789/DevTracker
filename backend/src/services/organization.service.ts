import mongoose from "mongoose";
import { generateOrgSlug } from "../utils/organization.util.js";
import Organization from "../models/organization.model.js";
import OrganizationMember from "../models/organization-member.model.js";
import { AppError } from "../errors/app-error.js";
import type { UpdateOrganizationInput } from "../types/organization.types.js";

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

export const updateOrganization = async (
  userId: string,
  organizationSlug: string,
  input: UpdateOrganizationInput,
) => {
  // 1. Find organization using slug
  const organization = await Organization.findOne({
    slug: organizationSlug,
  });

  if (!organization) {
    throw new AppError(404, "Organization not found");
  }

  // 2. Verify user has OWNER or ADMIN role
  const membership = await OrganizationMember.findOne({
    userId,
    organizationId: organization._id,
    role: { $in: ["OWNER", "ADMIN"] },
  });

  if (!membership) {
    throw new AppError(
      403,
      "You do not have permission to update this organization",
    );
  }

  // 3. Prepare update fields
  const updateFields: {
    name?: string;
    slug?: string;
  } = {};

  if (input.name !== undefined) {
    const newSlug = generateOrgSlug(input.name);

    if (!newSlug) {
      throw new AppError(400, "Organization name cannot generate a valid slug");
    }

    // 4. Check slug uniqueness only if it changes
    if (newSlug !== organization.slug) {
      const existingOrganization = await Organization.findOne({
        slug: newSlug,
        _id: { $ne: organization._id },
      });

      if (existingOrganization) {
        throw new AppError(409, "Organization slug already exists");
      }
    }

    updateFields.name = input.name;
    updateFields.slug = newSlug;
  }

  // 5. Update organization
  const updatedOrganization = await Organization.findByIdAndUpdate(
    organization._id,
    {
      $set: updateFields,
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!updatedOrganization) {
    throw new AppError(404, "Organization not found");
  }

  return updatedOrganization;
};
