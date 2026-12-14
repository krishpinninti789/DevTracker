import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app-error.js";
import { ZodError } from "zod";

const isDuplicateKeyError = (error: unknown): error is { code: number } => {
  // this is type predicate , this tells ts that if true then error contains code value
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
};

const isCastError = (error: unknown): error is { name: string } => {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "CastError"
  );
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
  }
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  if (isDuplicateKeyError(err)) {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists",
    });
  }
  if (isCastError(err)) {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID",
    });
  }

  console.error("Unexpected error:", err);
  // useful for the internal server team to inspect the logs
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
