import { Router } from "express";
import {
  createProject,
  getProjectByID,
  getProjects,
} from "../controllers/project.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { createProjectSchema } from "../validations/project.validation.js";

const router = Router();

router.get("/", getProjects);

router.post("/", validate(createProjectSchema), createProject);

router.get("/:id", getProjectByID);

export default router;
