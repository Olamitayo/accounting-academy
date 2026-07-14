"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { awardAchievements } from "@/lib/achievements";

/** Server actions for lesson progress and bookmarks (signed-in users). */

export async function toggleBookmark(lessonId: string, path: string) {
  const session = await auth();
  if (!session?.user) return { error: "Sign in to bookmark lessons." };
  const userId = session.user.id;

  const key = { userId_lessonId: { userId, lessonId } };
  const existing = await prisma.bookmark.findUnique({ where: key });
  if (existing) {
    await prisma.bookmark.delete({ where: key });
  } else {
    await prisma.bookmark.create({ data: { userId, lessonId } });
    await awardAchievements(userId);
  }
  revalidatePath(path);
  revalidatePath("/dashboard");
  return { bookmarked: !existing };
}

export async function setLessonComplete(
  lessonId: string,
  complete: boolean,
  path: string
) {
  const session = await auth();
  if (!session?.user) return { error: "Sign in to track your progress." };
  const userId = session.user.id;

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, completedAt: complete ? new Date() : null },
    update: { completedAt: complete ? new Date() : null },
  });
  if (complete) await awardAchievements(userId);
  revalidatePath(path);
  revalidatePath("/dashboard");
  return { completed: complete };
}

/** Record that the signed-in user opened a lesson (for "continue learning").
 *  Fired on mount by the lesson page; a no-op for guests. */
export async function recordLessonVisit(lessonId: string) {
  const session = await auth();
  if (!session?.user) return;
  const userId = session.user.id;
  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId },
    update: { startedAt: new Date() }, // bump recency; completedAt untouched
  });
}
