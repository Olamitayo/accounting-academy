import { Meilisearch } from "meilisearch";
import { prisma } from "@/lib/db";

/**
 * Search layer (server-side only — the master key must never reach the
 * client; the browser talks to /api/search which proxies to Meilisearch).
 *
 * One index, `content`, holds every searchable thing with a `type`
 * discriminator so a single query returns lessons, glossary terms and
 * standards together, ranked by relevance.
 */

export const CONTENT_INDEX = "content";

export type SearchDoc = {
  id: string;
  type: "lesson" | "glossary" | "standard";
  title: string;
  subtitle: string;
  body: string;
  url: string;
};

export function searchClient() {
  return new Meilisearch({
    host: process.env.MEILISEARCH_HOST ?? "http://localhost:7700",
    apiKey: process.env.MEILISEARCH_API_KEY,
  });
}

/** Rough markdown → plain text for index bodies and snippets. */
function stripMarkdown(md: string): string {
  return md
    .replace(/\|/g, " ")
    .replace(/[#>*_`]/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Pull all published content from Postgres and shape it for the index. */
export async function buildSearchDocuments(): Promise<SearchDoc[]> {
  const docs: SearchDoc[] = [];

  const lessons = await prisma.lesson.findMany({
    where: { status: "PUBLISHED" },
    include: {
      module: { include: { subject: true } },
      sections: { orderBy: { order: "asc" } },
    },
  });
  for (const lesson of lessons) {
    const body = [
      lesson.summary,
      ...lesson.sections.map((s) => `${s.heading ?? ""} ${s.body}`),
    ]
      .map(stripMarkdown)
      .join(" ")
      .slice(0, 8000);
    docs.push({
      id: `lesson_${lesson.id}`,
      type: "lesson",
      title: lesson.title,
      subtitle: `${lesson.module.subject.title} · ${lesson.module.title}`,
      body,
      url: `/courses/${lesson.module.slug}/${lesson.slug}`,
    });
  }

  const terms = await prisma.glossaryTerm.findMany();
  for (const term of terms) {
    docs.push({
      id: `glossary_${term.id}`,
      type: "glossary",
      title: term.term,
      subtitle: "Glossary",
      body: stripMarkdown([term.definition, term.example ?? ""].join(" ")),
      url: `/glossary#${term.slug}`,
    });
  }

  const standards = await prisma.standard.findMany({
    include: {
      references: {
        where: { lesson: { is: { status: "PUBLISHED" } } },
        include: { lesson: { include: { module: true } } },
        take: 1,
      },
    },
  });
  for (const std of standards) {
    const citing = std.references[0]?.lesson;
    docs.push({
      id: `standard_${std.id}`,
      type: "standard",
      title: `${std.code} — ${std.title}`,
      subtitle: `${std.body} standard`,
      body: stripMarkdown(std.summary ?? ""),
      // Land the user on a lesson that teaches the standard when one exists.
      url: citing ? `/courses/${citing.module.slug}/${citing.slug}` : "/courses",
    });
  }

  return docs;
}

/** Recreate settings and replace all documents. Called by `npm run search:index`
 *  (and later by the admin panel on publish). */
export async function reindexAll() {
  const client = searchClient();
  const index = client.index<SearchDoc>(CONTENT_INDEX);

  await client.createIndex(CONTENT_INDEX, { primaryKey: "id" }).catch(() => {
    /* index already exists */
  });

  await index.updateSettings({
    searchableAttributes: ["title", "subtitle", "body"],
    displayedAttributes: ["id", "type", "title", "subtitle", "body", "url"],
    filterableAttributes: ["type"],
    typoTolerance: { enabled: true },
  });

  const docs = await buildSearchDocuments();
  const task = await index.addDocuments(docs);
  await client.tasks.waitForTask(task.taskUid, { timeout: 30_000 });
  return docs.length;
}
