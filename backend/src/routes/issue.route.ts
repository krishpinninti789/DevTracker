import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  createIssue,
  deleteIssue,
  getIssueById,
  getIssues,
  updateIssue,
} from "../controllers/issue.controller.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.post("/", createIssue);

router.get("/", getIssues);

router.get("/:issueId", getIssueById);

router.patch("/:issueId", updateIssue);

router.delete("/:issueId", deleteIssue);

export default router;
