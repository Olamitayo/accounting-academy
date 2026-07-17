import { prisma } from "@/lib/db";

/** Subjects → modules with published-lesson counts, for /courses. */
export async function getCurriculum() {
  return prisma.subject.findMany({
    orderBy: { order: "asc" },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          _count: {
            select: { lessons: { where: { status: "PUBLISHED" } } },
          },
        },
      },
    },
  });
}

/** A module with its subject and published lessons, for /courses/[module]. */
export async function getModule(moduleSlug: string) {
  return prisma.module.findFirst({
    where: { slug: moduleSlug },
    include: {
      subject: true,
      lessons: {
        where: { status: "PUBLISHED" },
        orderBy: { order: "asc" },
        select: { slug: true, title: true, summary: true, estMinutes: true, order: true },
      },
    },
  });
}

/** A full lesson (sections, references, glossary) plus prev/next siblings. */
export async function getLesson(moduleSlug: string, lessonSlug: string) {
  const lesson = await prisma.lesson.findFirst({
    where: { slug: lessonSlug, status: "PUBLISHED", module: { slug: moduleSlug } },
    include: {
      module: { include: { subject: true } },
      sections: { orderBy: { order: "asc" } },
      references: { include: { book: { include: { author: true } }, standard: true } },
      glossaryTerms: { orderBy: { term: "asc" } },
      quizzes: {
        where: { status: "PUBLISHED", kind: "LESSON_QUIZ" },
        select: { id: true, title: true, _count: { select: { questions: true } } },
      },
      _count: { select: { flashcards: true } },
    },
  });
  if (!lesson) return null;

  const siblings = await prisma.lesson.findMany({
    where: { moduleId: lesson.moduleId, status: "PUBLISHED" },
    orderBy: { order: "asc" },
    select: { slug: true, title: true },
  });
  const index = siblings.findIndex((s) => s.slug === lesson.slug);

  return {
    lesson,
    prev: index > 0 ? siblings[index - 1] : null,
    next: index < siblings.length - 1 ? siblings[index + 1] : null,
  };
}
