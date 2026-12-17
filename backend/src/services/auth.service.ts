import argon2 from "argon2";
import { AppError } from "../errors/app-error.js";
import User from "../models/user.model.js";
import type { RegisterUserInput } from "../types/user.types.js";

export const registerUser = async (data: RegisterUserInput) => {
  const { name, email, password } = data;
  // 1. Check whether the email already exists.
  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  // 2. Hash the password using Argon2id.
  const hashedPassword = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  try {
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(409, "Email is already registered");
    }

    throw error;
  }
};
