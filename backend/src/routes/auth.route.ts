import { Router } from "express";
import { validate } from "../middlewares/validation.middleware.js";
import { registerUserSchema } from "../validations/user.validation.js";
import { register } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", validate(registerUserSchema), register);

export default router;
