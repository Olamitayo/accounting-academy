import { prisma } from "@/lib/db";

/** Everything the student dashboard needs, in one round of queries. */
export async function getDashboardData(userId: string) {
  const [
    continueLearning,
    completedCount,
    totalLessons,
    bookmarks,
    achievements,
    earned,
    attemptStats,
  ] = await Promise.all([
    prisma.lessonProgress.findMany({
      where: { userId, completedAt: null, lesson: { status: "PUBLISHED" } },
      orderBy: { startedAt: "desc" },
      take: 3,
      include: {
        lesson: {
          select: {
            slug: true,
            title: true,
            summary: true,
            estMinutes: true,
            module: { select: { slug: true, title: true } },
          },
        },
      },
    }),
    prisma.lessonProgress.count({ where: { userId, completedAt: { not: null } } }),
    prisma.lesson.count({ where: { status: "PUBLISHED" } }),
    prisma.bookmark.findMany({
      where: { userId, lesson: { status: "PUBLISHED" } },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        lesson: {
          select: {
            slug: true,
            title: true,
            module: { select: { slug: true, title: true } },
          },
        },
      },
    }),
    prisma.achievement.findMany({ orderBy: { title: "asc" } }),
    prisma.userAchievement.findMany({ where: { userId } }),
    prisma.quizAttempt.aggregate({
      where: { userId, submittedAt: { not: null } },
      _count: true,
      _max: { scorePct: true },
    }),
  ]);

  const earnedByAchievement = new Map(earned.map((e) => [e.achievementId, e.earnedAt]));

  return {
    continueLearning,
    stats: {
      completedLessons: completedCount,
      totalLessons,
      quizAttempts: attemptStats._count,
      bestScore: attemptStats._max.scorePct,
      achievementsEarned: earned.length,
      achievementsTotal: achievements.length,
    },
    bookmarks,
    achievements: achievements.map((a) => ({
      ...a,
      earnedAt: earnedByAchievement.get(a.id) ?? null,
    })),
  };
}
