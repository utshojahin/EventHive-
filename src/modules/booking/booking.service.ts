import { AppError } from "../../utils/AppError";
import { ICreateBookingPayload, IBooking, IUserBookingListItem } from "./booking.interface";
import { bookingRepository } from "./booking.repository";
import { eventRepository } from "../event/event.repository";

const createBooking = async (
  userId: number,
  payload: ICreateBookingPayload
): Promise<IBooking> => {
  const event = await eventRepository.getRawEventById(payload.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === userId) {
    throw new AppError(403, "Forbidden access: Organizers cannot book tickets for their own events");
  }

  const eventDate = new Date(event.date);
  const now = new Date();
  if (eventDate.getTime() < now.getTime()) {
    throw new AppError(400, "Cannot book tickets for a past event");
  }

  if (event.available_seats < payload.tickets_booked) {
    throw new AppError(
      400,
      `Not enough available seats. Requested: ${payload.tickets_booked}, Available: ${event.available_seats}`
    );
  }

  const numericPrice = Number(event.price);
  const totalPrice = numericPrice * payload.tickets_booked;

  return await bookingRepository.createBookingTransaction(userId, payload, totalPrice);
};

const getMyBookings = async (userId: number): Promise<IUserBookingListItem[]> => {
  return await bookingRepository.getBookingsByUserId(userId);
};

const cancelBooking = async (bookingId: number, userId: number): Promise<IBooking> => {
  if (isNaN(bookingId) || bookingId <= 0) {
    throw new AppError(400, "Invalid booking ID parameter");
  }

  const booking = await bookingRepository.getBookingById(bookingId);
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.attendee_id !== userId) {
    throw new AppError(403, "Forbidden access: You can only cancel your own bookings");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const event = await eventRepository.getRawEventById(booking.event_id);
  if (event) {
    const eventDate = new Date(event.date);
    const now = new Date();
    if (eventDate.getTime() < now.getTime()) {
      throw new AppError(400, "Cannot cancel booking for an event that has already passed");
    }
  }

  return await bookingRepository.cancelBookingTransaction(
    bookingId,
    booking.event_id,
    booking.tickets_booked
  );
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
