import { PrismaClient } from "@prisma/client";

const emailArg = process.argv[2]?.trim().toLowerCase();

if (!emailArg) {
  console.error("Usage: node scripts/make-admin.mjs <user-email>");
  process.exit(1);
}

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({ where: { email: emailArg } });
  if (!user) {
    console.error(`No user found with email: ${emailArg}`);
    console.error("Register the account on the website first, then re-run this script.");
    process.exit(1);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { role: "ADMIN" },
    select: { id: true, name: true, email: true, role: true },
  });

  console.log("User promoted to ADMIN successfully:");
  console.log(updated);
}

main()
  .catch((err) => {
    console.error("Failed to promote user:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

