import { z } from "zod";

export const registerUserSchema = z
  .object({
    name: z.string().trim().min(2).max(50),
    email: z.email().trim().toLowerCase(),

    password: z.string().min(8).max(128),
  })
  .strict();

export const loginUserSchema = z
  .object({
    email: z.email().trim().toLowerCase(),
    password: z.string().min(1, "Password is required"),
  })
  .strict();
