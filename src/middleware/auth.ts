import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import { AppError } from "../utils/AppError";
import { IAuthUser, UserRole } from "./index.d";

export const auth = (...requiredRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new AppError(401, "Unauthorized access: Token missing");
      }

      let token = authHeader.trim();
      if (token.startsWith("Bearer ")) {
        token = token.slice(7).trim();
      }

      if (!token) {
        throw new AppError(401, "Unauthorized access: Token missing or malformed");
      }

      let decoded: any;
      try {
        decoded = jwt.verify(token, config.jwt_secret);
      } catch (err: any) {
        throw new AppError(401, "Unauthorized access: Invalid or expired token");
      }

      if (!decoded || !decoded.id || !decoded.role) {
        throw new AppError(401, "Unauthorized access: Invalid token payload");
      }

      const userRole = decoded.role as UserRole;

      if (requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
        throw new AppError(403, "Forbidden access: Insufficient permissions");
      }

      req.user = {
        id: Number(decoded.id),
        role: userRole,
        email: decoded.email,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};
