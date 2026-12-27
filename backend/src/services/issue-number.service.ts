import type { ClientSession, Types } from "mongoose";
import Counter from "../models/counter.model.js";
import { AppError } from "../errors/app-error.js";

export const getNextIssueNumber = async (
  projectId: Types.ObjectId,
  session: ClientSession,
): Promise<number> => {
  const counter = await Counter.findOneAndUpdate(
    { projectId },
    {
      $inc: { lastIssueNumber: 1 },
    },
    {
      returnDocument: "after",
      session,
    },
  );

  if (!counter) {
    throw new AppError(500, "Issue counter not initialized for this project");
  }

  return counter.lastIssueNumber;
};
