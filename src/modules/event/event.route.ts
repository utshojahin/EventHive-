import { Router } from "express";
import { eventController } from "./event.controller";
import { auth } from "../../middleware/auth";

const router = Router();

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

router.post("/", auth("organizer"), eventController.createEvent);
router.patch("/:id", auth("organizer"), eventController.updateEvent);
router.put("/:id", auth("organizer"), eventController.updateEvent);
router.delete("/:id", auth("organizer"), eventController.deleteEvent);

export const eventRoutes = router;
