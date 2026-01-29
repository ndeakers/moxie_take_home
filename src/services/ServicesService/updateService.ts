import prisma from "../../../prisma/client";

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

  const service = await prisma.service.update({
    where: { id: serviceId },
    data: updateData,
  });

  return service;
};
