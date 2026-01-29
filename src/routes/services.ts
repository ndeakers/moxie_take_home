import express, { Request, Response } from "express";
import ServiceService from "../services/ServicesService";
import { ValidationError } from "../utils/errors";
import { validatePriceAndDuration } from "../utils/serviceValidation";

const router = express.Router();

// get a service by id
router.get("/:id", async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const service = await ServiceService.getService(id);
    return res.status(200).json(service);
  } catch (err) {
    next(err);
  }
});

// update a service
router.patch("/:id", async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, duration } = req.body;

    if (
      name === undefined &&
      description === undefined &&
      price === undefined &&
      duration === undefined
    ) {
      throw new ValidationError("At least one update field must be provided.");
    }

    const { price: priceNum, duration: durationNum } = validatePriceAndDuration(
      price,
      duration,
    );

    const service = await ServiceService.updateService({
      serviceId: id,
      name,
      description,
      price: priceNum,
      duration: durationNum,
    });

    return res.status(200).json(service);
  } catch (err) {
    next(err);
  }
});

export default router;
