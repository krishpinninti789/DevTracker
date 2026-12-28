import express from "express";
import healthRoutes from "./routes/health.routes.js";
import projectRoutes from "./routes/project.route.js";
import authRoutes from "./routes/auth.route.js";
import issueRoutes from "./routes/issue.route.js";
import organizationRoutes from "./routes/organization.route.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/health", healthRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/projects/:projectId/issues", issueRoutes);

app.use("/api/organizations", organizationRoutes);

app.use(errorHandler);

export default app;
