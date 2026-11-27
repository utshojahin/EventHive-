import { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const globalErrorHandler: ErrorRequestHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.code === "23505") {
    statusCode = 409;
    message = "Email already exists";
  }

  if (err.code === "23503" || err.code === "23514") {
    statusCode = 400;
    message = "Invalid database constraint or referenced entity does not exist";
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Unauthorized access: Invalid or expired token";
  }

  if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    message = "Malformed JSON payload";
  }

  res.status(statusCode).json({
    success: false,
    message: message,
  });
};
