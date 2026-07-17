import { prisma } from "@/lib/db";

/**
 * Assessment data access + grading.
 *
 * Security model: `getQuizForTaking` strips `isCorrect`, option explanations
 * and solutions before anything reaches the browser. Answers are graded
 * server-side (`gradeQuiz`), which is also the only place the full solution
 * and explanations are revealed — after submission.
 */

export async function listQuizzes() {
  return prisma.quiz.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ kind: "asc" }, { title: "asc" }],
    include: {
      lesson: { select: { slug: true, title: true, module: { select: { slug: true, title: true } } } },
      _count: { select: { questions: true } },
    },
  });
}

/** Quiz payload safe to send to the client — no answers, no explanations. */
export async function getQuizForTaking(quizId: string) {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, status: "PUBLISHED" },
    include: {
      questions: {
        orderBy: { order: "asc" },
        include: {
          question: {
            select: {
              id: true,
              prompt: true,
              hints: true,
              examSource: true,
              options: {
                orderBy: { label: "asc" },
                select: { label: true, text: true },
              },
            },
          },
        },
      },
    },
  });
  if (!quiz) return null;
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    kind: quiz.kind,
    timeLimitMin: quiz.timeLimitMin,
    passMarkPct: quiz.passMarkPct,
    questions: quiz.questions.map((qq) => ({
      id: qq.question.id,
      prompt: qq.question.prompt,
      hints: qq.question.hints,
      examSource: qq.question.examSource,
      options: qq.question.options,
    })),
  };
}

export type TakeableQuiz = NonNullable<Awaited<ReturnType<typeof getQuizForTaking>>>;

export type QuestionResult = {
  questionId: string;
  prompt: string;
  selected: string | null;
  correctLabel: string;
  isCorrect: boolean;
  /** why the selected option was right/wrong, when the seed provides it */
  selectedExplanation: string | null;
  solution: string;
  lessonUrl: string | null;
  lessonTitle: string | null;
};

export type QuizResult = {
  attemptId: string | null;
  scorePct: number;
  correctCount: number;
  total: number;
  passed: boolean;
  results: QuestionResult[];
};

/** Grade submitted answers; persist an attempt when a user is signed in. */
export async function gradeQuiz(
  quizId: string,
  answers: Record<string, string>,
  userId?: string
): Promise<QuizResult | null> {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, status: "PUBLISHED" },
    include: {
      questions: {
        orderBy: { order: "asc" },
        include: {
          question: {
            include: {
              options: { orderBy: { label: "asc" } },
              lesson: { select: { slug: true, title: true, module: { select: { slug: true } } } },
            },
          },
        },
      },
    },
  });
  if (!quiz) return null;

  const results: QuestionResult[] = quiz.questions.map(({ question }) => {
    const selected = answers[question.id] ?? null;
    const correct = question.options.find((o) => o.isCorrect)!;
    const chosen = question.options.find((o) => o.label === selected);
    return {
      questionId: question.id,
      prompt: question.prompt,
      selected,
      correctLabel: correct.label,
      isCorrect: chosen?.isCorrect ?? false,
      selectedExplanation: chosen?.explanation ?? null,
      solution: question.solution,
      lessonUrl: question.lesson
        ? `/courses/${question.lesson.module.slug}/${question.lesson.slug}`
        : null,
      lessonTitle: question.lesson?.title ?? null,
    };
  });

  const correctCount = results.filter((r) => r.isCorrect).length;
  const scorePct = Math.round((correctCount / results.length) * 100);
  const passed = scorePct >= quiz.passMarkPct;

  let attemptId: string | null = null;
  if (userId) {
    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId: quiz.id,
        userId,
        submittedAt: new Date(),
        scorePct,
        answers: {
          create: results.map((r) => ({
            questionId: r.questionId,
            selectedOption: r.selected,
            isCorrect: r.isCorrect,
            marksAwarded: r.isCorrect ? 1 : 0,
          })),
        },
      },
    });
    attemptId = attempt.id;
  }

  return { attemptId, scorePct, correctCount, total: results.length, passed, results };
}

/** Recent attempts for the dashboard. */
export async function getRecentAttempts(userId: string, take = 5) {
  return prisma.quizAttempt.findMany({
    where: { userId, submittedAt: { not: null } },
    orderBy: { submittedAt: "desc" },
    take,
    include: { quiz: { select: { id: true, title: true, passMarkPct: true } } },
  });
}

/** Flashcard decks (one per lesson that has cards). */
export async function listFlashcardDecks() {
  const lessons = await prisma.lesson.findMany({
    where: { status: "PUBLISHED", flashcards: { some: {} } },
    orderBy: { title: "asc" },
    select: {
      slug: true,
      title: true,
      module: { select: { slug: true, title: true } },
      _count: { select: { flashcards: true } },
    },
  });
  return lessons;
}

export async function getFlashcards(lessonSlug: string) {
  const lesson = await prisma.lesson.findFirst({
    where: { slug: lessonSlug, status: "PUBLISHED" },
    select: {
      slug: true,
      title: true,
      module: { select: { slug: true } },
      flashcards: { orderBy: { order: "asc" }, select: { id: true, front: true, back: true } },
    },
  });
  return lesson;
}
