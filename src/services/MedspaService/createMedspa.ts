import prisma from "../../../prisma/client";

/**
 *   id           String        @id @default(uuid())
  name         String
  phoneNumber  String        @map("phone_number")
  email        String
  createdAt    DateTime      @default(now()) @map("created_at")
  updatedAt    DateTime      @updatedAt @map("updated_at")
  address      Address?
  services     Service[]
  appointments Appointment[]
 */

interface CreateMedspaArgs {
  name: string;
  phoneNumber: string;
  email: string;
  address: {
    streetAddress1: string;
    streetAddress2: string;
    city: string;
    state: string;
    zipCode: string;
  };
}
export const createMedspa = async ({
  name,
  phoneNumber,
  email,
  address,
}: CreateMedspaArgs) => {
  const medspa = await prisma.medspa.create({
    data: {
      name,
      email,
      phoneNumber,
      address: {
        create: {
          streetAddress: address.streetAddress1,
          streetAddress2: address.streetAddress2 || undefined,
          city: address.city,
          state: address.state,
          zipCode: address.zipCode,
        },
      },
    },
  });
  return medspa;
};
