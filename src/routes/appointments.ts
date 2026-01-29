import express, { Request, Response } from "express";
import AppointmentService from "../services/AppointmentService";
import { ValidationError } from "../utils/errors";
import { AppointmentStatus } from "../generated/prisma/enums";

const router = express.Router();

// get all appointments
router.get("/", async (req: Request, res: Response, next) => {
  try {
    const appointments = await AppointmentService.getAppointments();
    return res.status(200).json(appointments);
  } catch (err) {
    next(err);
  }
});

// get an appointment by id
router.get("/:id", async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const appointment = await AppointmentService.getAppointment(id);
    return res.status(200).json(appointment);
  } catch (err) {
    next(err);
  }
});

// update appointment
router.patch("/:id", async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !AppointmentStatus[status]) {
      throw new ValidationError("valid status is required.");
    }

    const appointment = await AppointmentService.updateAppointment({
      appointmentId: id,
      status,
    });

    return res.status(200).json(appointment);
  } catch (err) {
    next(err);
  }
});

export default router;
