import type { Request, NextFunction, Response } from "express";
import * as organizationService from "../services/organization.service.js";
import { AppError } from "../errors/app-error.js";
import type { UpdateOrganizationInput } from "../types/organization.types.js";

export const createOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.auth) {
      throw new AppError(401, "Unauthorized");
    }
    const { name } = req.body;
    const userId = req.auth.userId;
    const organization = await organizationService.createOrganization(
      name,
      userId,
    );

    res.status(201).json({
      success: true,
      message: "Organization created successfully",
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganizations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.auth) {
      throw new AppError(401, "Unauthorized");
    }

    const organizations = await organizationService.getOrganizations(
      req.auth.userId,
    );

    res.status(200).json({
      success: true,
      message: "Organizations fetched successfully",
      data: organizations,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganizationBySlug = async (
  req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = req.params;
    const { userId } = req.auth!;

    const organization = await organizationService.getOrganizationBySlug(
      userId,
      slug,
    );

    res.status(200).json({
      success: true,
      message: "Organization retrieved successfully",
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrganization = async (
  req: Request<{ slug: string }, {}, UpdateOrganizationInput>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { slug } = req.params;
    const { userId } = req.auth!;
    const input = req.body;
    const updatedOrganization = await organizationService.updateOrganization(
      userId,
      slug,
      input,
    );

    res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      data: updatedOrganization,
    });
  } catch (error) {
    next(error);
  }
};
