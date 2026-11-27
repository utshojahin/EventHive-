import { Request, Response, NextFunction } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";
import { validateCreateBooking } from "./booking.validation";
import { AppError } from "../../utils/AppError";

const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user || !req.user.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const validatedData = validateCreateBooking(req.body);
    const result = await bookingService.createBooking(req.user.id, validatedData);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user || !req.user.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const result = await bookingService.getMyBookings(req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user || !req.user.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const bookingId = Number(req.params.id);
    const result = await bookingService.cancelBooking(bookingId, req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
