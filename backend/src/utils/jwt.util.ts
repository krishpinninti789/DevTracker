import { randomUUID } from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";

// Read and validate JWT configuration.
const jwtSecret = process.env.JWT_SECRET;
const jwtExpiresIn = process.env.JWT_EXPIRES_IN;
const jwtIssuer = process.env.JWT_ISSUER;
const jwtAudience = process.env.JWT_AUDIENCE;

// Fail immediately if required configuration is missing.
if (!jwtSecret) {
  throw new Error("JWT_SECRET is not configured");
}

if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET must contain at least 32 bytes");
}

if (!jwtExpiresIn || !jwtIssuer || !jwtAudience) {
  throw new Error("JWT configuration is incomplete");
}

export const signAccessToken = (userId: string): string => {
  const payload = {
    sub: userId,
  };

  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: jwtExpiresIn as NonNullable<SignOptions["expiresIn"]>,
    issuer: jwtIssuer,
    audience: jwtAudience,
    jwtid: randomUUID(),
  };

  return jwt.sign(payload, jwtSecret, options);
};

export const verifyAccessToken = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, jwtSecret, {
    algorithms: ["HS256"],
    issuer: jwtIssuer,
    audience: jwtAudience,
  });

  if (typeof decoded === "string") {
    throw new Error("Invalid JWT payload");
  }

  if (
    typeof decoded.sub !== "string" ||
    typeof decoded.jti !== "string" ||
    typeof decoded.iat !== "number" ||
    typeof decoded.exp !== "number"
  ) {
    throw new Error("Invalid JWT claims");
  }

  return decoded;
};
