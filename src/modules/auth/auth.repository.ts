import { pool } from "../../db/db";
import { IUser, ISignupPayload } from "./auth.interface";

const findUserByEmail = async (email: string): Promise<IUser | null> => {
  const query = `
    SELECT id, name, email, password, role, created_at, updated_at
    FROM users
    WHERE LOWER(email) = LOWER($1);
  `;
  const result = await pool.query(query, [email]);
  return result.rows.length > 0 ? (result.rows[0] as IUser) : null;
};

const findUserById = async (id: number): Promise<IUser | null> => {
  const query = `
    SELECT id, name, email, role, created_at, updated_at
    FROM users
    WHERE id = $1;
  `;
  const result = await pool.query(query, [id]);
  return result.rows.length > 0 ? (result.rows[0] as IUser) : null;
};

const createUser = async (payload: ISignupPayload & { password: string }): Promise<Omit<IUser, "password">> => {
  const query = `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at;
  `;
  const values = [payload.name, payload.email, payload.password, payload.role || "attendee"];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const authRepository = {
  findUserByEmail,
  findUserById,
  createUser,
};
