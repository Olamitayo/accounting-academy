import Link from "next/link";
import type { Metadata } from "next";
import { ClipboardCheck, GalleryVerticalEnd, ListChecks, Timer } from "lucide-react";
import { listQuizzes } from "@/lib/assessment";

export const metadata: Metadata = {
  title: "Practice",
  description:
    "Quizzes, module tests and timed mock exams — exam-style questions with full solutions.",
};

const KIND_META = {
  LESSON_QUIZ: { label: "Lesson quizzes", icon: ListChecks, blurb: "Quick checks after each lesson." },
  MODULE_TEST: { label: "Module tests", icon: ClipboardCheck, blurb: "Everything in a module, in one sitting." },
  MOCK_EXAM: { label: "Mock exams", icon: Timer, blurb: "Timed, mixed-topic and exam-style." },
} as const;

export default async function PracticePage() {
  const quizzes = await listQuizzes();
  const kinds = ["MOCK_EXAM", "MODULE_TEST", "LESSON_QUIZ"] as const;

  return (
    <>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Practice</h1>
        <p className="mt-2 text-muted-foreground">
          Exam-style questions with hints, full solutions and links back to the
          lesson. Sign in to keep your scores.
        </p>
        <Link
          href="/flashcards"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <GalleryVerticalEnd className="size-4" />
          Prefer flashcards? Browse the decks
        </Link>
      </div>

      <div className="mt-10 space-y-12">
        {kinds.map((kind) => {
          const group = quizzes.filter((q) => q.kind === kind);
          if (group.length === 0) return null;
          const meta = KIND_META[kind];
          return (
            <section key={kind}>
              <h2 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
                <meta.icon className="size-5 text-primary" />
                {meta.label}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{meta.blurb}</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((quiz) => (
                  <Link
                    key={quiz.id}
                    href={`/practice/${quiz.id}`}
                    className="flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
                  >
                    <h3 className="font-semibold leading-snug">{quiz.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm text-muted-foreground">
                      {quiz.description}
                    </p>
                    <p className="mt-4 text-xs text-muted-foreground">
                      {quiz._count.questions} questions
                      {quiz.timeLimitMin ? ` · ${quiz.timeLimitMin} min` : " · untimed"}
                      {` · pass ${quiz.passMarkPct}%`}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
