import { Request, Response, NextFunction } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { authService } from "./auth.service";
import { validateSignup, validateLogin } from "./auth.validation";

const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = validateSignup(req.body);
    const result = await authService.signup(validatedData);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = validateLogin(req.body);
    const result = await authService.login(validatedData);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  signup,
  login,
};
