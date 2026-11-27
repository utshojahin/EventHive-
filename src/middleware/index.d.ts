export type UserRole = "attendee" | "organizer";

export interface IAuthUser {
  id: number;
  role: UserRole;
  email?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: IAuthUser;
    }
  }
}
