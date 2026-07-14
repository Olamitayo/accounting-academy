import { prisma } from "@/lib/db";

/**
 * Achievements: definitions + award engine.
 *
 * Definitions are upserted by the seed (never deleted, so earned badges
 * survive reseeding). `awardAchievements(userId)` re-evaluates every
 * predicate and creates any newly-earned rows — call it after the events
 * that can change eligibility (lesson completed, quiz submitted, bookmark
 * added). Idempotent by design.
 */

export const ACHIEVEMENT_DEFINITIONS = [
  {
    slug: "first-lesson",
    title: "First Steps",
    description: "Complete your first lesson.",
    iconKey: "footprints",
  },
  {
    slug: "five-lessons",
    title: "Dedicated Scholar",
    description: "Complete five lessons.",
    iconKey: "graduation-cap",
  },
  {
    slug: "first-quiz",
    title: "Quiz Rookie",
    description: "Submit your first quiz.",
    iconKey: "pencil-line",
  },
  {
    slug: "perfect-score",
    title: "Perfect Score",
    description: "Score 100% on any quiz.",
    iconKey: "target",
  },
  {
    slug: "bookworm",
    title: "Bookworm",
    description: "Bookmark three lessons to revisit.",
    iconKey: "book-marked",
  },
] as const;

type Slug = (typeof ACHIEVEMENT_DEFINITIONS)[number]["slug"];

const PREDICATES: Record<Slug, (userId: string) => Promise<boolean>> = {
  "first-lesson": async (userId) =>
    (await prisma.lessonProgress.count({ where: { userId, completedAt: { not: null } } })) >= 1,
  "five-lessons": async (userId) =>
    (await prisma.lessonProgress.count({ where: { userId, completedAt: { not: null } } })) >= 5,
  "first-quiz": async (userId) =>
    (await prisma.quizAttempt.count({ where: { userId, submittedAt: { not: null } } })) >= 1,
  "perfect-score": async (userId) =>
    (await prisma.quizAttempt.count({ where: { userId, scorePct: 100 } })) >= 1,
  bookworm: async (userId) =>
    (await prisma.bookmark.count({ where: { userId } })) >= 3,
};

/** Evaluate all predicates and award anything newly earned. */
export async function awardAchievements(userId: string): Promise<string[]> {
  const [definitions, earned] = await Promise.all([
    prisma.achievement.findMany(),
    prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } }),
  ]);
  const earnedIds = new Set(earned.map((e) => e.achievementId));
  const newlyEarned: string[] = [];

  for (const achievement of definitions) {
    if (earnedIds.has(achievement.id)) continue;
    const predicate = PREDICATES[achievement.slug as Slug];
    if (!predicate) continue;
    if (await predicate(userId)) {
      await prisma.userAchievement.create({
        data: { userId, achievementId: achievement.id },
      });
      newlyEarned.push(achievement.slug);
    }
  }
  return newlyEarned;
}
