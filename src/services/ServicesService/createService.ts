import prisma from "../../../prisma/client";

interface CreateServiceArgs {
  medspaId: string;
  name: string;
  description?: string;
  price: number; // in cents
  duration: number; // in minutes
}

export const createService = async ({
  medspaId,
  name,
  description,
  price,
  duration,
}: CreateServiceArgs) => {
  const service = await prisma.service.create({
    data: {
      medspaId,
      name,
      description: description || undefined,
      price,
      duration,
    },
  });
  return service;
};
