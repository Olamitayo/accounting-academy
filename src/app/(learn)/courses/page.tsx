import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { getCurriculum } from "@/lib/content";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "The full accounting curriculum — Financial Accounting to Professional Ethics, beginner to professional.",
};

export default async function CoursesPage() {
  const subjects = await getCurriculum();

  return (
    <>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Courses</h1>
        <p className="mt-2 text-muted-foreground">
          The complete path from your first T-account to professional level.
          Work through the modules in order, or jump to the topic you need.
        </p>
      </div>

      <div className="mt-10 space-y-12">
        {subjects.map((subject) => (
          <section key={subject.id}>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {subject.title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{subject.description}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subject.modules.map((mod) => {
                const lessonCount = mod._count.lessons;
                return (
                  <Link
                    key={mod.id}
                    href={`/courses/${mod.slug}`}
                    className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
                  >
                    <h3 className="font-semibold leading-snug">{mod.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm text-muted-foreground">
                      {mod.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="size-3.5" />
                        {lessonCount > 0
                          ? `${lessonCount} lesson${lessonCount === 1 ? "" : "s"}`
                          : "Coming soon"}
                      </span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
