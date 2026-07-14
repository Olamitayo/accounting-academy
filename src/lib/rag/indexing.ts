import { prisma } from "@/lib/db";
import { searchClient } from "@/lib/search";

/**
 * Knowledge-base chunking for the AI tutor.
 *
 * On each sync, published lesson sections are split into KnowledgeChunk rows
 * (Postgres = provenance + source of truth) and mirrored into a Meilisearch
 * `chunks` index used for retrieval. Retrieval is keyword-based today;
 * when production Postgres gains pgvector (increment 5b), the same chunks
 * gain embeddings without touching the tutor pipeline.
 */

export const CHUNKS_INDEX = "chunks";

/** Retrieval document — everything the tutor needs to answer AND cite. */
export type ChunkDoc = {
  id: string;
  lessonId: string;
  lessonTitle: string;
  sectionKind: string;
  heading: string;
  text: string;
  url: string;
  /** Formatted citations for the lesson (book/chapter/standard). */
  sources: string[];
};

const MAX_CHUNK_CHARS = 2400;

/** Split a long section body on paragraph boundaries. */
function splitBody(body: string): string[] {
  if (body.length <= MAX_CHUNK_CHARS) return [body];
  const parts: string[] = [];
  let current = "";
  for (const paragraph of body.split(/\n\n+/)) {
    if (current && current.length + paragraph.length > MAX_CHUNK_CHARS) {
      parts.push(current);
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
  }
  if (current) parts.push(current);
  return parts;
}

/** Rebuild KnowledgeChunk rows and the Meilisearch chunks index. */
export async function syncKnowledgeChunks(): Promise<number> {
  const lessons = await prisma.lesson.findMany({
    where: { status: "PUBLISHED" },
    include: {
      module: true,
      sections: { orderBy: { order: "asc" } },
      references: { include: { book: { include: { author: true } }, standard: true } },
    },
  });

  await prisma.knowledgeChunk.deleteMany();

  const docs: ChunkDoc[] = [];
  for (const lesson of lessons) {
    const sources = lesson.references.map((ref) => {
      if (ref.book) {
        const author = ref.book.author ? `${ref.book.author.name}, ` : "";
        const chapter = ref.chapter ? `, ${ref.chapter}` : "";
        return `${author}${ref.book.title}${chapter}`;
      }
      if (ref.standard) {
        const chapter = ref.chapter ? `, ${ref.chapter}` : "";
        return `${ref.standard.code} — ${ref.standard.title}${chapter}`;
      }
      return ref.note ?? "";
    }).filter(Boolean);

    for (const section of lesson.sections) {
      for (const [i, text] of splitBody(section.body).entries()) {
        const row = await prisma.knowledgeChunk.create({
          data: {
            lessonId: lesson.id,
            content: text,
            tokenCount: Math.ceil(text.length / 4),
          },
        });
        docs.push({
          id: `${row.id}_${i}`,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          sectionKind: section.kind,
          heading: section.heading ?? section.kind,
          text,
          url: `/courses/${lesson.module.slug}/${lesson.slug}`,
          sources,
        });
      }
    }
  }

  const client = searchClient();
  await client.createIndex(CHUNKS_INDEX, { primaryKey: "id" }).catch(() => {});
  const index = client.index<ChunkDoc>(CHUNKS_INDEX);
  await index.updateSettings({
    searchableAttributes: ["heading", "lessonTitle", "text"],
    filterableAttributes: ["lessonId"],
  });
  await index.deleteAllDocuments();
  const task = await index.addDocuments(docs);
  await client.tasks.waitForTask(task.taskUid, { timeout: 30_000 });
  return docs.length;
}
