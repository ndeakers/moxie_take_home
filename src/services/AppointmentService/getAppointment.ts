import prisma from "../../../prisma/client";
import { NotFoundError } from "../../utils/errors";

export const getAppointment = async (appointmentId: string) => {
  // get appointment details and services
  const appointment = await prisma.appointment.findUnique({
    where: {
      id: appointmentId,
    },
    include: {
      services: {
        include: {
          service: true,
        },
      },
    },
  });

  if (!appointment) {
    throw new NotFoundError("Appointment not found.");
  }
  return appointment;
};
