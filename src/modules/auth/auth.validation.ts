import { AppError } from "../../utils/AppError";

export const validateSignup = (payload: any) => {
  const { name, email, password, role } = payload || {};

  if (!name || typeof name !== "string" || name.trim() === "") {
    throw new AppError(400, "Name is required");
  }

  if (!email || typeof email !== "string" || email.trim() === "") {
    throw new AppError(400, "Email is required");
  }

  if (!password || typeof password !== "string") {
    throw new AppError(400, "Password is required");
  }

  const assignedRole = role || "attendee";
  if (assignedRole !== "attendee" && assignedRole !== "organizer") {
    throw new AppError(400, "Role must be either attendee or organizer");
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: assignedRole,
  };
};

export const validateLogin = (payload: any) => {
  const { email, password } = payload || {};

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  return {
    email: String(email).trim().toLowerCase(),
    password: String(password),
  };
};
