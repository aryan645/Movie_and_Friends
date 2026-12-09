import {prisma} from "../lib/prisma"

async function main() {
  try {
    const user = await prisma.user.create({
      data: {
        email: "test@example.com",
        name: "Test User",
        passwordHash: "dummy-hash",
      },
    });
    console.log(user);
  } catch (error) {
    console.log("Something went wrong", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();

