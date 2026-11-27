import { AppError } from "../../utils/AppError";
import { ICreateEventPayload, IUpdateEventPayload, IEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (organizerId: number, payload: ICreateEventPayload): Promise<IEvent> => {
  return await eventRepository.createEvent(organizerId, payload);
};

const getAllEvents = async (searchQuery?: string): Promise<IEvent[]> => {
  return await eventRepository.getAllEvents(searchQuery);
};

const getEventById = async (id: number): Promise<IEvent> => {
  if (isNaN(id) || id <= 0) {
    throw new AppError(400, "Invalid event ID parameter");
  }

  const event = await eventRepository.getEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

const updateEvent = async (
  eventId: number,
  userId: number,
  payload: IUpdateEventPayload
): Promise<IEvent> => {
  if (isNaN(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID parameter");
  }

  const existingEvent = await eventRepository.getRawEventById(eventId);
  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  if (existingEvent.organizer_id !== userId) {
    throw new AppError(403, "Forbidden access: You can only update your own events");
  }

  let calculatedAvailableSeats: number | undefined;
  if (payload.total_seats !== undefined) {
    const confirmedSold = await eventRepository.getConfirmedSoldTicketsCount(eventId);
    const newAvailable = payload.total_seats - confirmedSold;

    if (newAvailable < 0) {
      throw new AppError(
        400,
        "Validation error: New total_seats cannot be less than already confirmed booked seats"
      );
    }
    calculatedAvailableSeats = newAvailable;
  }

  return await eventRepository.updateEvent(eventId, payload, calculatedAvailableSeats);
};

const deleteEvent = async (eventId: number, userId: number): Promise<void> => {
  if (isNaN(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID parameter");
  }

  const existingEvent = await eventRepository.getRawEventById(eventId);
  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  if (existingEvent.organizer_id !== userId) {
    throw new AppError(403, "Forbidden access: You can only delete your own events");
  }

  const confirmedCount = await eventRepository.getConfirmedSoldTicketsCount(eventId);
  if (confirmedCount > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await eventRepository.deleteEvent(eventId);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
