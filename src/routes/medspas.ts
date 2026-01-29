import express, { Request, Response } from "express";
import MedspaService from "../services/MedspaService";
import ServiceService from "../services/ServicesService";
import { ValidationError } from "../utils/errors";
import AppointmentService from "../services/AppointmentService";
import { validatePriceAndDuration } from "../utils/serviceValidation";

const router = express.Router();

// list all services for a given medspa
router.get("/:id/services", async (req: Request, res: Response, next) => {
  try {
    const { id: medspaId } = req.params;
    const services = await ServiceService.getServicesForMedspa(medspaId);
    return res.status(200).json(services);
  } catch (err) {
    next(err);
  }
});

// create a service for a medspa
router.post("/:id/services", async (req: Request, res: Response, next) => {
  try {
    const { id: medspaId } = req.params;
    const { name, description, price, duration } = req.body;
    if (
      !name ||
      price === undefined ||
      price === null ||
      duration === undefined ||
      duration === null
    ) {
      throw new ValidationError("name, price, and duration are required.");
    }
    const { price: priceNum, duration: durationNum } = validatePriceAndDuration(
      price,
      duration,
    );
    const service = await ServiceService.createService({
      medspaId,
      name,
      description,
      price: priceNum,
      duration: durationNum,
    });

    return res.status(201).json(service);
  } catch (err) {
    next(err);
  }
});

// create an appointment for a medspa
router.post("/:id/appointments", async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { startTime, serviceIds } = req.body;
    if (!startTime) throw new ValidationError("Start Time must be provided.");
    if (!serviceIds || !Array.isArray(serviceIds) || serviceIds.length === 0) {
      throw new ValidationError("At least one service must be provided.");
    }
    const startDate = new Date(startTime);
    if (Number.isNaN(startDate.getTime())) {
      throw new ValidationError("Start time must be a valid date.");
    }
    const appointment = await AppointmentService.createAppointment({
      medspaId: id,
      startTime: startDate,
      serviceIds,
    });
    return res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
});

// create a medspa
router.post("/", async (req: Request, res: Response, next) => {
  try {
    const { name, phoneNumber, email, address } = req.body;
    if (!name || !phoneNumber || !email || !address) {
      throw new ValidationError(
        "name, phone number, email, and address are required.",
      );
    }
    if (
      !address.streetAddress1 ||
      !address.city ||
      !address.state ||
      !address.zipCode
    ) {
      throw new ValidationError(
        "address must include streetAddress1, city, state, and zipCode.",
      );
    }

    const medspa = await MedspaService.createMedspa({
      name,
      phoneNumber,
      email,
      address,
    });

    return res.status(201).json(medspa);
  } catch (err) {
    next(err);
  }
});

export default router;
