import prisma from "../../../prisma/client";
import { AppointmentStatus } from "../../generated/prisma/enums";
import { NotFoundError, ValidationError } from "../../utils/errors";

interface CreateAppointmentArgs {
  medspaId: string;
  startTime: Date;
  serviceIds: string[];
}

export const createAppointment = async ({
  medspaId,
  startTime,
  serviceIds,
}: CreateAppointmentArgs) => {
  if (!serviceIds || serviceIds.length === 0) {
    throw new ValidationError("At least one service must be provided.");
  }

  const services = await prisma.service.findMany({
    where: {
      id: { in: serviceIds },
      medspaId, // Ensure services belong to the same medspa
    },
  });
  if (services.length !== serviceIds.length) {
    throw new NotFoundError(`Services provided not found.`);
  }

  // I'm calculating the denormalized prices and durations here
  const totalPrice = services.reduce((sum, service) => sum + service.price, 0);
  const totalDuration = services.reduce(
    (sum, service) => sum + service.duration,
    0,
  );

  // Create appointment with services (appointment services join table).
  const appointment = await prisma.appointment.create({
    data: {
      medspaId,
      startTime,
      totalPrice,
      totalDuration,
      status: AppointmentStatus.SCHEDULED,
      services: {
        create: serviceIds.map((serviceId) => ({
          serviceId,
        })),
      },
    },
    include: {
      services: {
        include: {
          service: true,
        },
      },
    },
  });

  return appointment;
};
