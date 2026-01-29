import prisma from "../../../prisma/client";
import { NotFoundError } from "../../utils/errors";

export const getServicesForMedspa = async (medspaId: string) => {
  const medspa = await prisma.medspa.findUnique({
    where: { id: medspaId },
  });
  if (!medspa) {
    throw new NotFoundError("Medspa not found.");
  }

  const services = await prisma.service.findMany({
    where: { medspaId },
  });

  return services;
};
