import prisma from "../../../prisma/client";

export const getAppointments = async () => {
  const appointments = await prisma.appointment.findMany({
    include: {
      services: {
        include: {
          service: true,
        },
      },
    },
    orderBy: {
      startTime: "desc",
    },
  });

  return appointments;
};
