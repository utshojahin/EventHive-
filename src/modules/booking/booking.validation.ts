import { AppError } from "../../utils/AppError";

export const validateCreateBooking = (payload: any) => {
  const { event_id, tickets_booked } = payload || {};

  if (!event_id) {
    throw new AppError(400, "event_id is required");
  }

  if (!tickets_booked || Number(tickets_booked) <= 0) {
    throw new AppError(400, "tickets_booked must be a positive number");
  }

  return {
    event_id: Number(event_id),
    tickets_booked: Number(tickets_booked),
  };
};
