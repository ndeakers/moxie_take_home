import prisma from "../../../prisma/client";

export const getServicesForMedspa = async (medspaId: string) => {
  const services = await prisma.service.findMany({
    where: { medspaId },
  });

  return services;
};
