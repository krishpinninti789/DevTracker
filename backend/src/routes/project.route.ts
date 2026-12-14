import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProjectByID,
  getProjects,
  updateProject,
} from "../controllers/project.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import {
  createProjectSchema,
  updateProjectSchema,
} from "../validations/project.validation.js";

const router = Router();

router.get("/", getProjects);

router.post("/", validate(createProjectSchema), createProject);

router.get("/:id", getProjectByID);

router.patch("/:id", validate(updateProjectSchema), updateProject);

router.delete("/:id", deleteProject);

export default router;
