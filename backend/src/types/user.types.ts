import type z from "zod";
import type { registerUserSchema } from "../validations/user.validation.js";

export type RegisterUserInput = z.infer<typeof registerUserSchema>;
