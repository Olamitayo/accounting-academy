import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Glossary",
  description:
    "Every accounting term defined in plain language, with Nigerian examples.",
};

export default async function GlossaryPage() {
  const terms = await prisma.glossaryTerm.findMany({
    orderBy: { term: "asc" },
    include: {
      lessons: {
        where: { status: "PUBLISHED" },
        select: { slug: true, title: true, module: { select: { slug: true } } },
      },
    },
  });

  // Group alphabetically for the letter navigation.
  const groups = new Map<string, typeof terms>();
  for (const term of terms) {
    const letter = term.term[0].toUpperCase();
    groups.set(letter, [...(groups.get(letter) ?? []), term]);
  }
  const letters = [...groups.keys()].sort();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Glossary</h1>
      <p className="mt-2 text-muted-foreground">
        {terms.length} terms, defined in the simplest language possible — with
        Nigerian examples wherever they help.
      </p>

      <nav aria-label="Jump to letter" className="mt-6 flex flex-wrap gap-1.5">
        {letters.map((letter) => (
          <a
            key={letter}
            href={`#letter-${letter}`}
            className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
          >
            {letter}
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-10">
        {letters.map((letter) => (
          <section key={letter} id={`letter-${letter}`} className="scroll-mt-24">
            <h2 className="text-xl font-bold text-primary">{letter}</h2>
            <dl className="mt-3 space-y-3">
              {groups.get(letter)!.map((term) => (
                <div
                  key={term.id}
                  id={term.slug}
                  className="scroll-mt-24 rounded-xl border border-border bg-card p-5"
                >
                  <dt className="font-semibold">{term.term}</dt>
                  <dd className="mt-1.5 text-sm text-muted-foreground">
                    {term.definition}
                    {term.example && (
                      <span className="mt-2 block rounded-lg bg-muted/60 px-3 py-2 italic">
                        {term.example}
                      </span>
                    )}
                    {term.lessons.length > 0 && (
                      <span className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-xs uppercase tracking-wide">Appears in:</span>
                        {term.lessons.map((lesson) => (
                          <Link
                            key={lesson.slug}
                            href={`/courses/${lesson.module.slug}/${lesson.slug}`}
                            className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/20"
                          >
                            {lesson.title}
                          </Link>
                        ))}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
