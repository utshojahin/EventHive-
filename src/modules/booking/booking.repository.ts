import { pool } from "../../db/db";
import { IBooking, ICreateBookingPayload, IUserBookingListItem } from "./booking.interface";

const createBookingTransaction = async (
  attendeeId: number,
  payload: ICreateBookingPayload,
  totalPrice: number
): Promise<IBooking> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const updateSeatsQuery = `
      UPDATE events
      SET available_seats = available_seats - $1,
          updated_at = NOW()
      WHERE id = $2
      RETURNING available_seats;
    `;
    await client.query(updateSeatsQuery, [payload.tickets_booked, payload.event_id]);

    const insertBookingQuery = `
      INSERT INTO bookings (
        event_id, attendee_id, tickets_booked, total_price, status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at;
    `;
    const bookingResult = await client.query(insertBookingQuery, [
      payload.event_id,
      attendeeId,
      payload.tickets_booked,
      totalPrice.toFixed(2),
    ]);

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getBookingsByUserId = async (userId: number): Promise<IUserBookingListItem[]> => {
  const query = `
    SELECT 
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC;
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const getBookingById = async (bookingId: number): Promise<IBooking | null> => {
  const query = `
    SELECT id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
    FROM bookings
    WHERE id = $1;
  `;
  const result = await pool.query(query, [bookingId]);
  return result.rows.length > 0 ? (result.rows[0] as IBooking) : null;
};

const cancelBookingTransaction = async (
  bookingId: number,
  eventId: number,
  ticketsRefunded: number
): Promise<IBooking> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const updateBookingQuery = `
      UPDATE bookings
      SET status = 'cancelled',
          updated_at = NOW()
      WHERE id = $1
      RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at;
    `;
    const bookingResult = await client.query(updateBookingQuery, [bookingId]);

    const refundSeatsQuery = `
      UPDATE events
      SET available_seats = available_seats + $1,
          updated_at = NOW()
      WHERE id = $2;
    `;
    await client.query(refundSeatsQuery, [ticketsRefunded, eventId]);

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingRepository = {
  createBookingTransaction,
  getBookingsByUserId,
  getBookingById,
  cancelBookingTransaction,
};
