import { AppError } from "../../utils/AppError";

export const validateCreateEvent = (payload: any) => {
  const { title, description, category, date, location, total_seats, price } = payload || {};

  if (!title) throw new AppError(400, "Title is required");
  if (!description) throw new AppError(400, "Description is required");
  if (!category) throw new AppError(400, "Category is required");
  if (!date) throw new AppError(400, "Date is required");
  if (!location) throw new AppError(400, "Location is required");
  if (total_seats === undefined || Number(total_seats) <= 0) {
    throw new AppError(400, "Valid total seats count greater than 0 is required");
  }
  if (price === undefined || Number(price) < 0) {
    throw new AppError(400, "Valid price is required");
  }

  return {
    title: String(title).trim(),
    description: String(description).trim(),
    category: String(category).trim(),
    date: new Date(date).toISOString(),
    location: String(location).trim(),
    total_seats: Number(total_seats),
    price: Number(price),
  };
};

export const validateUpdateEvent = (payload: any) => {
  if (!payload || typeof payload !== "object" || Object.keys(payload).length === 0) {
    throw new AppError(400, "At least one field must be provided to update");
  }
  return payload;
};
