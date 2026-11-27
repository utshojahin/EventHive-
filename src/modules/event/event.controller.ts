import { Request, Response, NextFunction } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { eventService } from "./event.service";
import { validateCreateEvent, validateUpdateEvent } from "./event.validation";
import { AppError } from "../../utils/AppError";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user || !req.user.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const validatedData = validateCreateEvent(req.body);
    const result = await eventService.createEvent(req.user.id, validatedData);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const searchQuery = req.query.search as string | undefined;
    const result = await eventService.getAllEvents(searchQuery);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const eventId = Number(req.params.id);
    const result = await eventService.getEventById(eventId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user || !req.user.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const eventId = Number(req.params.id);
    const validatedData = validateUpdateEvent(req.body);
    const result = await eventService.updateEvent(eventId, req.user.id, validatedData);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user || !req.user.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const eventId = Number(req.params.id);
    await eventService.deleteEvent(eventId, req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
