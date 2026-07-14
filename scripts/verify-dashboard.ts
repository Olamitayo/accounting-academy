/**
 * Smoke test for progress, bookmarks, achievements and dashboard data:
 * npx tsx scripts/verify-dashboard.ts (db must be running, content seeded).
 */
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { awardAchievements } from "../src/lib/achievements";
import { getDashboardData } from "../src/lib/dashboard";
import { gradeQuiz } from "../src/lib/assessment";

async function main() {
  const user = await prisma.user.findFirstOrThrow({
    where: { email: "adaeze.test@example.com" },
  });
  const lessons = await prisma.lesson.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { title: "asc" },
    take: 3,
  });

  // Fresh slate for progress/bookmarks (achievements accumulate by design)
  await prisma.lessonProgress.deleteMany({ where: { userId: user.id } });
  await prisma.bookmark.deleteMany({ where: { userId: user.id } });
  await prisma.userAchievement.deleteMany({ where: { userId: user.id } });

  // Take a quiz at 80% through the real grading path (reseeds wipe attempts)
  const quiz = await prisma.quiz.findFirstOrThrow({
    where: { title: { contains: "Double Entry" } },
    include: { questions: { include: { question: { include: { options: true } } } } },
  });
  const answers: Record<string, string> = {};
  for (const [i, qq] of quiz.questions.entries()) {
    const options = qq.question.options;
    answers[qq.question.id] = (i === 0
      ? options.find((o) => !o.isCorrect)
      : options.find((o) => o.isCorrect))!.label;
  }
  const graded = await gradeQuiz(quiz.id, answers, user.id);
  console.log(`took "${quiz.title}" → ${graded?.scorePct}%`);

  // 1. Visit two lessons, complete one → first-lesson earned, five-lessons not
  await prisma.lessonProgress.create({ data: { userId: user.id, lessonId: lessons[0].id } });
  await prisma.lessonProgress.create({
    data: { userId: user.id, lessonId: lessons[1].id, completedAt: new Date() },
  });
  let earned = await awardAchievements(user.id);
  console.log(`after completing 1 lesson → newly earned: ${earned.join(", ")}`);
  if (!earned.includes("first-lesson")) throw new Error("first-lesson not awarded");
  if (earned.includes("five-lessons")) throw new Error("five-lessons awarded too early");

  // first-quiz should also be earned (attempts exist from the assessment test)
  if (!earned.includes("first-quiz")) throw new Error("first-quiz not awarded");

  // 2. Three bookmarks → bookworm
  for (const lesson of lessons) {
    await prisma.bookmark.create({ data: { userId: user.id, lessonId: lesson.id } });
  }
  earned = await awardAchievements(user.id);
  console.log(`after 3 bookmarks → newly earned: ${earned.join(", ")}`);
  if (!earned.includes("bookworm")) throw new Error("bookworm not awarded");

  // 3. Idempotent — nothing double-awarded
  earned = await awardAchievements(user.id);
  if (earned.length !== 0) throw new Error("achievements double-awarded");
  console.log("award engine idempotent ✓");

  // 4. Dashboard data reflects all of it
  const data = await getDashboardData(user.id);
  console.log(
    `dashboard: ${data.stats.completedLessons}/${data.stats.totalLessons} lessons, ` +
      `${data.stats.quizAttempts} attempts, best ${data.stats.bestScore}%, ` +
      `${data.stats.achievementsEarned}/${data.stats.achievementsTotal} achievements, ` +
      `${data.bookmarks.length} bookmarks, continue-learning: ${data.continueLearning.length}`
  );
  if (data.stats.completedLessons !== 1) throw new Error("completed count wrong");
  if (data.stats.achievementsEarned !== 3) throw new Error("expected 3 earned achievements");
  if (data.bookmarks.length !== 3) throw new Error("bookmarks wrong");
  // continue-learning shows the visited-but-uncompleted lesson
  if (!data.continueLearning.some((p) => p.lesson.slug === lessons[0].slug)) {
    throw new Error("continue-learning missing the in-progress lesson");
  }
  // perfect-score must still be locked (best is 80%)
  const perfect = data.achievements.find((a) => a.slug === "perfect-score");
  if (perfect?.earnedAt) throw new Error("perfect-score should be locked");
  console.log("perfect-score correctly locked (best score is 80%) ✓");

  console.log("\nAll dashboard checks passed.");
}

main()
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
