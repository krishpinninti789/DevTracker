import argon2, { argon2id } from "argon2";
import { AppError } from "../errors/app-error.js";
import User, { type IUser } from "../models/user.model.js";
import type { LoginUserInput, RegisterUserInput } from "../types/user.types.js";
import { signAccessToken } from "../utils/jwt.util.js";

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

export const loginUser = async (data: LoginUserInput) => {
  const { email, password } = data;
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }
  const isPasswordValid = await argon2.verify(user.password, password);

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const accessToken = signAccessToken(user._id.toString());
  // 4. Return safe user information.
  return {
    accessToken,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
  };
};
