import type { NextFunction, Request, Response } from "express";

import { AppError } from "../errors/app-error.js";
import { verifyAccessToken } from "../utils/jwt.util.js";

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const authorization = req.headers.authorization;

    // 1. Check whether the Authorization header exists.
    if (!authorization) {
      throw new AppError(401, "Authentication token is required");
    }

    // 2. Validate the Bearer token format.
    const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);

    if (scheme?.toLowerCase() !== "bearer" || !token || extraParts.length > 0) {
      throw new AppError(401, "Invalid authorization header");
    }

    // 3. Verify the JWT.
    const decoded = verifyAccessToken(token);

    // 4. Attach authenticated identity to the request.
    req.auth = {
      userId: decoded.sub!,
      tokenId: decoded.jti!,
    };

    // 5. Continue to the next middleware/controller.
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    // Invalid, expired, malformed or incorrectly signed JWT.
    next(new AppError(401, "Invalid or expired authentication token"));
  }
};
