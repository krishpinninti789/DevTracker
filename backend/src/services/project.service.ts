import { AppError } from "../errors/app-error.js";

export const getProjects = async () => {
  let projects: string[] = ["DevTinder", "Netflix"];
  // let projects: string[] = [];
  if (projects.length === 0) {
    throw new AppError(404, "No projects found");
  }
  return projects;
};
