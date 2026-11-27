import { Router } from "express";
import { bookingController } from "./booking.controller";
import { auth } from "../../middleware/auth";

const router = Router();

router.post("/", auth(), bookingController.createBooking);
router.get("/", auth(), bookingController.getMyBookings);

router.patch("/:id/cancel", auth(), bookingController.cancelBooking);
router.put("/:id/cancel", auth(), bookingController.cancelBooking);

export const bookingRoutes = router;
