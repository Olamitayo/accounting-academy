import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, Construction } from "lucide-react";
import { getModule } from "@/lib/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  const { moduleSlug } = await params;
  const mod = await getModule(moduleSlug);
  return mod
    ? { title: mod.title, description: mod.description }
    : { title: "Module not found" };
}

export default async function ModulePage({
  params,
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  const { moduleSlug } = await params;
  const mod = await getModule(moduleSlug);
  if (!mod) notFound();

  return (
    <>
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/courses" className="hover:text-foreground">Courses</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{mod.title}</span>
      </nav>

      <div className="mt-4 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {mod.subject.title}
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{mod.title}</h1>
        <p className="mt-2 text-muted-foreground">{mod.description}</p>
        {mod.tracks.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {mod.tracks.map((track) => (
              <li
                key={track}
                className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
              >
                {track.replace("_", " ")}
              </li>
            ))}
          </ul>
        )}
      </div>

      {mod.lessons.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center">
          <Construction className="mx-auto size-8 text-muted-foreground" />
          <h2 className="mt-4 font-semibold">Lessons in production</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Our editors are writing this module now. Start with{" "}
            <Link href="/courses/introduction-to-accounting" className="text-primary hover:underline">
              Introduction to Accounting
            </Link>{" "}
            while you wait.
          </p>
        </div>
      ) : (
        <ol className="mt-10 space-y-3">
          {mod.lessons.map((lesson, i) => (
            <li key={lesson.slug}>
              <Link
                href={`/courses/${mod.slug}/${lesson.slug}`}
                className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-sm font-semibold text-muted-foreground">
                  {i + 1}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold group-hover:text-primary">
                    {lesson.title}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {lesson.summary}
                  </span>
                </span>
                <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3.5" />
                  {lesson.estMinutes} min
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
