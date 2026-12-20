import type z from "zod";
import type {
  loginUserSchema,
  registerUserSchema,
} from "../validations/user.validation.js";

export type RegisterUserInput = z.infer<typeof registerUserSchema>;

export type LoginUserInput = z.infer<typeof loginUserSchema>;
