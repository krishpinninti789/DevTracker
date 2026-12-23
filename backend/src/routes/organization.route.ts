import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createOrganizationSchema } from "../validations/organization.validation.js";
import { validate } from "../middlewares/validation.middleware.js";
import { createOrganization } from "../controllers/organization.controller.js";

const router = Router();

router.post(
  "/",
  authenticate,
  validate(createOrganizationSchema),
  createOrganization,
);

export default router;
