import prisma from "../../../prisma/client";
import { AppointmentStatus } from "../../generated/prisma/enums";

interface UpdateServiceArgs {
  serviceId: string;
  name?: string;
  description?: string;
  price?: number; // in cents
  duration?: number; // in minutes
}

export const updateService = async ({
  serviceId,
  name,
  description,
  price,
  duration,
}: UpdateServiceArgs) => {
  const updateData: {
    name?: string;
    description?: string | null;
    price?: number;
    duration?: number;
  } = {};

  if (name !== undefined) updateData.name = name;
  if (description !== undefined) updateData.description = description || null;
  if (price !== undefined) updateData.price = price;
  if (duration !== undefined) updateData.duration = duration;

  const service = await prisma.$transaction(async (tx) => {
    const updated = await tx.service.update({
      where: { id: serviceId },
      data: updateData,
    });

    /* 
    If we change the price or duration of the service we should recalculate scheduled appointments 
    to reflect that change.
    */
    if (price !== undefined || duration !== undefined) {
      const scheduledAppointments = await tx.appointment.findMany({
        where: {
          status: AppointmentStatus.SCHEDULED,
          services: {
            some: { serviceId },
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

      for (const appointment of scheduledAppointments) {
        const totalPrice = appointment.services.reduce(
          (sum, as) => sum + as.service.price,
          0,
        );
        const totalDuration = appointment.services.reduce(
          (sum, as) => sum + as.service.duration,
          0,
        );

        await tx.appointment.update({
          where: { id: appointment.id },
          data: { totalPrice, totalDuration },
        });
      }
    }

    return updated;
  });

  return service;
};
