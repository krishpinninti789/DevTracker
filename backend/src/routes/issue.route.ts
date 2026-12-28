import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createIssue } from "../controllers/issue.controller.js";

const router = Router({ mergeParams: true });

router.post("/", authenticate, createIssue);

export default router;
