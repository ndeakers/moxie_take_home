import prisma from "../../../prisma/client";
import { AppointmentStatus } from "../../generated/prisma/enums";

interface UpdateAppointmentArgs {
  appointmentId: string;
  status: AppointmentStatus;
}

export const updateAppointment = async ({
  appointmentId,
  status,
}: UpdateAppointmentArgs) => {
  const appointment = await prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      status,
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
