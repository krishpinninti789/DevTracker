import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "../validations/organization.validation.js";
import { validate } from "../middlewares/validation.middleware.js";
import {
  createOrganization,
  getOrganizationBySlug,
  getOrganizations,
  updateOrganization,
} from "../controllers/organization.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", validate(createOrganizationSchema), createOrganization);

router.get("/", getOrganizations);

router.get("/:slug", getOrganizationBySlug);

router.patch("/:slug", validate(updateOrganizationSchema), updateOrganization);

export default router;
