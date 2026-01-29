import prisma from "../../../prisma/client";
import { NotFoundError } from "../../utils/errors";

export const getService = async (serviceId: string) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    throw new NotFoundError("Service not found");
  }

  return service;
};
