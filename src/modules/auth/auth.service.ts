import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config";
import { AppError } from "../../utils/AppError";
import { ISignupPayload, ILoginPayload, IAuthResponse, IUser } from "./auth.interface";
import { authRepository } from "./auth.repository";

const signup = async (payload: ISignupPayload): Promise<Omit<IUser, "password">> => {
  const existingUser = await authRepository.findUserByEmail(payload.email);
  if (existingUser) {
    throw new AppError(409, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const newUser = await authRepository.createUser({
    ...payload,
    password: hashedPassword,
  });

  return newUser;
};

const login = async (payload: ILoginPayload): Promise<IAuthResponse> => {
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user || !user.password) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatch = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  } as any);

  const { password, ...userWithoutPassword } = user;

  return {
    token,
    user: userWithoutPassword,
  };
};

export const authService = {
  signup,
  login,
};
