/** Promote a user by email: npx tsx scripts/make-admin.ts user@example.com [ROLE] */
import "dotenv/config";
import { prisma } from "../src/lib/db";
import type { Role } from "../src/generated/prisma/enums";

async function main() {
  const email = process.argv[2];
  const role = (process.argv[3] ?? "ADMIN") as Role;
  if (!email) {
    console.error("usage: npx tsx scripts/make-admin.ts <email> [STUDENT|LECTURER|EDITOR|ADMIN]");
    process.exit(1);
  }
  const user = await prisma.user.update({ where: { email }, data: { role } });
  console.log(`${user.email} is now ${user.role}. (Takes effect at next sign-in.)`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e.message); process.exit(1); });
