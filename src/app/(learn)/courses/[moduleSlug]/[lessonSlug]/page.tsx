import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookText,
  ChevronRight,
  Clock,
  GalleryVerticalEnd,
  Library,
  PencilLine,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getLesson } from "@/lib/content";
import { SectionRenderer } from "@/components/lesson/section-renderer";
import { LessonActions } from "@/components/lesson/lesson-actions";
import { StudyMode } from "@/components/study/study-mode";

type Params = Promise<{ moduleSlug: string; lessonSlug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { moduleSlug, lessonSlug } = await params;
  const data = await getLesson(moduleSlug, lessonSlug);
  return data
    ? { title: data.lesson.title, description: data.lesson.summary }
    : { title: "Lesson not found" };
}

export default async function LessonPage({ params }: { params: Params }) {
  const { moduleSlug, lessonSlug } = await params;
  const [data, session] = await Promise.all([
    getLesson(moduleSlug, lessonSlug),
    auth(),
  ]);
  if (!data) notFound();
  const { lesson, prev, next } = data;

  const userId = session?.user?.id;
  const [bookmark, progress] = userId
    ? await Promise.all([
        prisma.bookmark.findUnique({
          where: { userId_lessonId: { userId, lessonId: lesson.id } },
        }),
        prisma.lessonProgress.findUnique({
          where: { userId_lessonId: { userId, lessonId: lesson.id } },
        }),
      ])
    : [null, null];

  return (
    <article className="mx-auto max-w-3xl">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/courses" className="hover:text-foreground">Courses</Link>
        <ChevronRight className="size-3.5" />
        <Link href={`/courses/${lesson.module.slug}`} className="hover:text-foreground">
          {lesson.module.title}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{lesson.title}</span>
      </nav>

      <header className="mt-5">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
        <p className="mt-2 text-muted-foreground">{lesson.summary}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5" />
          About {lesson.estMinutes} minutes · {lesson.module.subject.title}
        </p>
        {userId && (
          <div className="mt-4">
            <LessonActions
              lessonId={lesson.id}
              path={`/courses/${lesson.module.slug}/${lesson.slug}`}
              initialBookmarked={Boolean(bookmark)}
              initialCompleted={Boolean(progress?.completedAt)}
            />
          </div>
        )}
      </header>

      <div className="mt-8 space-y-8">
        {lesson.sections.map((section) => (
          <SectionRenderer key={section.id} section={section} />
        ))}
      </div>

      {userId && <StudyMode lessonId={lesson.id} />}

      {(lesson.quizzes.length > 0 || lesson._count.flashcards > 0) && (
        <section className="mt-10 grid gap-3 sm:grid-cols-2">
          {lesson.quizzes.map((quiz) => (
            <Link
              key={quiz.id}
              href={`/practice/${quiz.id}`}
              className="rounded-xl border border-primary/40 bg-primary/5 p-5 transition-colors hover:border-primary"
            >
              <p className="flex items-center gap-2 font-semibold">
                <PencilLine className="size-4.5 text-primary" />
                Test yourself
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {quiz.title} · {quiz._count.questions} questions
              </p>
            </Link>
          ))}
          {lesson._count.flashcards > 0 && (
            <Link
              href={`/flashcards/${lesson.slug}`}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <p className="flex items-center gap-2 font-semibold">
                <GalleryVerticalEnd className="size-4.5 text-primary" />
                Flashcards
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {lesson._count.flashcards} quick revision cards for this lesson
              </p>
            </Link>
          )}
        </section>
      )}

      {lesson.glossaryTerms.length > 0 && (
        <section className="mt-10">
          <h2 className="flex items-center gap-2.5 text-lg font-semibold tracking-tight sm:text-xl">
            <BookText className="size-5 text-muted-foreground" />
            Key terms in this lesson
          </h2>
          <dl className="mt-4 space-y-3">
            {lesson.glossaryTerms.map((term) => (
              <div key={term.id} className="rounded-xl border border-border bg-card p-4">
                <dt className="font-medium">{term.term}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">
                  {term.definition}
                  {term.example && (
                    <span className="mt-1 block italic">e.g. {term.example}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {lesson.references.length > 0 && (
        <section className="mt-10">
          <h2 className="flex items-center gap-2.5 text-lg font-semibold tracking-tight sm:text-xl">
            <Library className="size-5 text-muted-foreground" />
            References & further reading
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {lesson.references.map((ref) => (
              <li key={ref.id} className="rounded-lg bg-muted/50 px-4 py-3">
                {ref.book && (
                  <>
                    {ref.book.author && <span>{ref.book.author.name}, </span>}
                    <span className="italic">{ref.book.title}</span>
                    {ref.book.edition && <span> ({ref.book.edition} ed.)</span>}
                    {ref.book.publisher && <span>, {ref.book.publisher}</span>}
                    {ref.book.year && <span>, {ref.book.year}</span>}
                  </>
                )}
                {ref.standard && (
                  <>
                    <span className="font-medium text-foreground">{ref.standard.code}</span>
                    <span> — {ref.standard.title}</span>
                  </>
                )}
                {ref.chapter && <span> · {ref.chapter}</span>}
                {ref.note && <span> · {ref.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
        {prev ? (
          <Link
            href={`/courses/${lesson.module.slug}/${prev.slug}`}
            className="group inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm transition-colors hover:border-primary/50"
          >
            <ArrowLeft className="size-4 text-muted-foreground transition-transform group-hover:-translate-x-0.5" />
            <span>
              <span className="block text-xs text-muted-foreground">Previous</span>
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/courses/${lesson.module.slug}/${next.slug}`}
            className="group inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm transition-colors hover:border-primary/50 sm:ml-auto sm:text-right"
          >
            <span>
              <span className="block text-xs text-muted-foreground">Next</span>
              {next.title}
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </nav>
    </article>
  );
}
