import "dotenv/config";
import prisma from "../prisma/client";

const main = async () => {
  const users = [
    {
      firstName: "Joe",
      lastName: "Montana",
      email: "joe@football.com",
      profile: {
        create: {
          bio: "Hall of Fame quarterback",
          phoneNumber: "+1-555-0100",
        },
      },
    },
    {
      firstName: "Sarah",
      lastName: "Johnson",
      email: "sarah.johnson@example.com",
      profile: {
        create: {
          bio: "Software engineer and tech enthusiast",
          phoneNumber: "+1-555-0101",
        },
      },
    },
    {
      firstName: "Michael",
      lastName: "Chen",
      email: "michael.chen@example.com",
      profile: {
        create: {
          bio: "Designer and creative director",
          phoneNumber: "+1-555-0102",
        },
      },
    },
  ];

  try {
    for (const userData of users) {
      await prisma.user.create({
        data: userData,
      });
    }

    console.log(`Successfully seeded ${users.length} users with profiles`);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
};

main();
