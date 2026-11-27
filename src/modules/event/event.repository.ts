import { pool } from "../../db/db";
import { IEvent, ICreateEventPayload, IUpdateEventPayload } from "./event.interface";

const createEvent = async (
  organizerId: number,
  payload: ICreateEventPayload
): Promise<IEvent> => {
  const query = `
    INSERT INTO events (
      title, description, category, date, location, total_seats, available_seats, price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at;
  `;
  const values = [
    payload.title,
    payload.description,
    payload.category,
    payload.date,
    payload.location,
    payload.total_seats,
    payload.total_seats,
    payload.price,
    organizerId,
  ];
  const result = await pool.query(query, values);
  return result.rows[0];
};

const getAllEvents = async (searchQuery?: string): Promise<IEvent[]> => {
  let query: string;
  let values: any[] = [];

  if (searchQuery && searchQuery.trim() !== "") {
    query = `
      SELECT id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at
      FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC;
    `;
    values = [`%${searchQuery.trim()}%`];
  } else {
    query = `
      SELECT id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at
      FROM events
      ORDER BY created_at DESC;
    `;
  }

  const result = await pool.query(query, values);
  return result.rows;
};

const getEventById = async (id: number): Promise<IEvent | null> => {
  const query = `
    SELECT 
      e.id, e.title, e.description, e.category, e.date, e.location, e.total_seats, e.available_seats, e.price, e.organizer_id, e.created_at, e.updated_at,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1;
  `;
  const result = await pool.query(query, [id]);
  return result.rows.length > 0 ? (result.rows[0] as IEvent) : null;
};

const getRawEventById = async (id: number): Promise<IEvent | null> => {
  const query = `
    SELECT id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at
    FROM events
    WHERE id = $1;
  `;
  const result = await pool.query(query, [id]);
  return result.rows.length > 0 ? (result.rows[0] as IEvent) : null;
};

const getConfirmedSoldTicketsCount = async (eventId: number): Promise<number> => {
  const query = `
    SELECT COALESCE(SUM(tickets_booked), 0)::INT AS total_sold
    FROM bookings
    WHERE event_id = $1 AND status = 'confirmed';
  `;
  const result = await pool.query(query, [eventId]);
  return result.rows[0].total_sold || 0;
};

const updateEvent = async (
  id: number,
  updates: IUpdateEventPayload,
  calculatedAvailableSeats?: number
): Promise<IEvent> => {
  const setClauses: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  if (updates.title !== undefined) {
    setClauses.push(`title = $${paramIndex++}`);
    values.push(updates.title);
  }
  if (updates.description !== undefined) {
    setClauses.push(`description = $${paramIndex++}`);
    values.push(updates.description);
  }
  if (updates.category !== undefined) {
    setClauses.push(`category = $${paramIndex++}`);
    values.push(updates.category);
  }
  if (updates.date !== undefined) {
    setClauses.push(`date = $${paramIndex++}`);
    values.push(updates.date);
  }
  if (updates.location !== undefined) {
    setClauses.push(`location = $${paramIndex++}`);
    values.push(updates.location);
  }
  if (updates.total_seats !== undefined) {
    setClauses.push(`total_seats = $${paramIndex++}`);
    values.push(updates.total_seats);
  }
  if (calculatedAvailableSeats !== undefined) {
    setClauses.push(`available_seats = $${paramIndex++}`);
    values.push(calculatedAvailableSeats);
  }
  if (updates.price !== undefined) {
    setClauses.push(`price = $${paramIndex++}`);
    values.push(updates.price);
  }

  setClauses.push(`updated_at = NOW()`);

  const query = `
    UPDATE events
    SET ${setClauses.join(", ")}
    WHERE id = $${paramIndex}
    RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at;
  `;
  values.push(id);

  const result = await pool.query(query, values);
  return result.rows[0];
};

const deleteEvent = async (id: number): Promise<void> => {
  const query = `
    DELETE FROM events
    WHERE id = $1;
  `;
  await pool.query(query, [id]);
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  getRawEventById,
  getConfirmedSoldTicketsCount,
  updateEvent,
  deleteEvent,
};
