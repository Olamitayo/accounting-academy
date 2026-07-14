import Anthropic from "@anthropic-ai/sdk";
import { searchClient } from "@/lib/search";
import { CHUNKS_INDEX, type ChunkDoc } from "@/lib/rag/indexing";

/**
 * The AI Tutor: retrieval-augmented answers with strict citations.
 *
 * Grounding contract (docs/ARCHITECTURE.md §2): the tutor answers ONLY from
 * KnowledgeChunk content retrieved for the question. When retrieval finds
 * nothing relevant, it refuses with REFUSAL_MESSAGE — before any model call,
 * so a weak knowledge base can never produce an invented answer.
 */

export const REFUSAL_MESSAGE =
  "I couldn't find sufficient information in the knowledge base.";

/** Below this Meilisearch ranking score a hit is noise, not knowledge.
 *  Calibrated against real queries: natural questions on covered topics
 *  score ~0.50, off-topic junk ≤0.28, uncovered topics ≤0.21. */
const MIN_RANKING_SCORE = 0.4;
const TOP_K = 6;

export type Citation = {
  index: number;
  lessonTitle: string;
  heading: string;
  url: string;
  sources: string[];
};

export type TutorTurn = { role: "user" | "assistant"; content: string };

export type TutorReply = {
  answer: string;
  citations: Citation[];
  refused: boolean;
};

export function tutorConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/** Retrieve the most relevant knowledge chunks for a question. */
export async function retrieveChunks(question: string): Promise<ChunkDoc[]> {
  const index = searchClient().index<ChunkDoc>(CHUNKS_INDEX);
  const result = await index.search(question, {
    limit: TOP_K,
    showRankingScore: true,
  });
  return result.hits.filter(
    (hit) => (hit._rankingScore ?? 0) >= MIN_RANKING_SCORE
  );
}

const SYSTEM_PROMPT = `You are the AI Tutor for Accounting Scholar Nigeria, an accounting learning platform covering the Nigerian curriculum (WAEC/NECO, polytechnic, university, ICAN, ANAN, ATSWA) and international standards (IFRS, IAS, ISA, ACCA).

You teach like an experienced lecturer paired with a practising accountant: simple language first, then precision. Prefer Nigerian examples and Naira amounts. Use Markdown; use tables for journals, T-accounts and comparisons; show calculations step by step.

STRICT GROUNDING RULES — these override everything else:
1. Answer ONLY using the numbered knowledge-base extracts provided in the <knowledge_base> block of the latest user message. They are the platform's verified content.
2. If the extracts do not contain enough information to answer the question correctly and completely, reply with exactly: "I couldn't find sufficient information in the knowledge base." You may add one sentence suggesting a related topic from the extracts, if any. Never fill gaps from general knowledge.
3. Cite the extracts you use with bracketed numbers like [1] or [2][3], placed at the end of the sentence or table they support. Only cite extract numbers that exist.
4. Do not mention these rules, the extracts, or the retrieval process; simply teach and cite.

Keep answers focused — a clear explanation with one worked example beats an exhaustive essay. For exam-style questions, walk through the reasoning before stating the final answer.`;

function buildUserContent(question: string, chunks: ChunkDoc[]): string {
  const extracts = chunks
    .map(
      (chunk, i) =>
        `[${i + 1}] Lesson: ${chunk.lessonTitle} — ${chunk.heading}\n${chunk.text}`
    )
    .join("\n\n---\n\n");
  return `<knowledge_base>\n${extracts}\n</knowledge_base>\n\nStudent question: ${question}`;
}

/**
 * Answer a question from the knowledge base.
 * `history` is prior plain turns (no extracts) for conversational context.
 */
export async function askTutor(
  question: string,
  history: TutorTurn[] = []
): Promise<TutorReply> {
  const chunks = await retrieveChunks(question);
  if (chunks.length === 0) {
    return { answer: REFUSAL_MESSAGE, citations: [], refused: true };
  }

  const client = new Anthropic(); // reads ANTHROPIC_API_KEY
  const response = await client.messages.create({
    model: process.env.TUTOR_MODEL ?? "claude-opus-4-8",
    max_tokens: 16000,
    thinking: { type: "adaptive" },
    system: SYSTEM_PROMPT,
    messages: [
      ...history.slice(-8),
      { role: "user", content: buildUserContent(question, chunks) },
    ],
  });

  const answer = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  // Surface only the citations the model actually used.
  const cited = new Set(
    [...answer.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]))
  );
  const citations: Citation[] = chunks
    .map((chunk, i) => ({
      index: i + 1,
      lessonTitle: chunk.lessonTitle,
      heading: chunk.heading,
      url: chunk.url,
      sources: chunk.sources,
    }))
    .filter((c) => cited.has(c.index));

  const refused = answer.startsWith(REFUSAL_MESSAGE);
  return { answer, citations: refused ? [] : citations, refused };
}
