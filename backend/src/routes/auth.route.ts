import { Router } from "express";
import { validate } from "../middlewares/validation.middleware.js";
import {
  loginUserSchema,
  registerUserSchema,
} from "../validations/user.validation.js";
import { register, login } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", validate(registerUserSchema), register);

router.post("/login", validate(loginUserSchema), login);

export default router;
