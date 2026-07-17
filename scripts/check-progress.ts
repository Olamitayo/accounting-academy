/** Quick check of the dev user's progress rows (used during verification). */
import "dotenv/config";
import { prisma } from "../src/lib/db";

async function main() {
  const user = await prisma.user.findFirstOrThrow({
    where: { email: "adaeze.test@example.com" },
  });
  const completed = await prisma.lessonProgress.findMany({
    where: { userId: user.id, completedAt: { not: null } },
    include: { lesson: { select: { slug: true } } },
  });
  console.log("completed lessons:", completed.map((c) => c.lesson.slug).join(", "));
  const visits = await prisma.lessonProgress.count({ where: { userId: user.id } });
  console.log("total progress rows:", visits);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
