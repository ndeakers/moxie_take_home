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
  const uniqueServiceIds = [...new Set(serviceIds)];
  if (uniqueServiceIds.length !== serviceIds.length) {
    throw new ValidationError("Duplicate service IDs are not allowed.");
  }

  const services = await prisma.service.findMany({
    where: {
      id: { in: uniqueServiceIds },
      medspaId, // Ensure services belong to the same medspa
    },
  });
  if (services.length !== uniqueServiceIds.length) {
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
        create: uniqueServiceIds.map((serviceId) => ({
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
