import "dotenv/config";
import { Role } from "@/app/types";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting databse seeding...");

  const teams = await Promise.all([
    prisma.team.create({
      data: {
        name: "Team Alpha",
        description: "This is Team Alpha",
        code: "ALPHA",
      },
    }),
    prisma.team.create({
      data: {
        name: "Team Beta",
        description: "This is Team Beta",
        code: "BETA",
      },
    }),
    prisma.team.create({
      data: {
        name: "Engineering",
        description: "This is Engineering Team",
        code: "ENG",
      },
    }),
    prisma.team.create({
      data: {
        name: "Operations",
        description: "This is Operations Team",
        code: "OPS",
      },
    }),
  ]);

  //Users
  const sampleUsers = [
    {
      name: "Alice Johnson",
      email: "alicejohnson@email.com",
      team: teams[0],
      role: Role.ADMIN,
    },
    {
      name: "Bob Smith",
      email: "bobsmith@email.com",
      team: teams[0],
      role: Role.MANAGER,
    },
    {
      name: "Charlie Brown",
      email: "charliebrown@email.com",
      team: teams[0],
      role: Role.USER,
    },
    {
      name: "David Lee",
      email: "davidlee@email.com",
      team: teams[1],
      role: Role.ADMIN,
    },
  ];

  console.log("Database seeding completed.");
}

main()
  .catch((e) => {
    console.log("Error seeding data:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
