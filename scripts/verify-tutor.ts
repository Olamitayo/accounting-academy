/**
 * Smoke test for the tutor's retrieval + refusal pipeline (no LLM call, no
 * API key needed): npx tsx scripts/verify-tutor.ts
 * Requires db + meilisearch + dev server running, and a built chunk index.
 */
import "dotenv/config";
import { askTutor, retrieveChunks, tutorConfigured, REFUSAL_MESSAGE } from "../src/lib/rag/tutor";

async function main() {
  // 1. On-curriculum questions retrieve relevant chunks
  for (const q of ["What is double entry?", "Explain the accounting equation", "users of accounting information"]) {
    const chunks = await retrieveChunks(q);
    console.log(`"${q}" → ${chunks.length} chunks; top: ${chunks[0]?.lessonTitle} — ${chunks[0]?.heading}`);
    if (chunks.length === 0) throw new Error(`no retrieval for on-topic question: ${q}`);
  }

  // 2. Off-curriculum question retrieves nothing → tutor refuses BEFORE any model call
  const offTopic = "How do I bake banana bread?";
  const none = await retrieveChunks(offTopic);
  console.log(`"${offTopic}" → ${none.length} chunks`);
  if (none.length !== 0) throw new Error("off-topic question should retrieve nothing");

  const reply = await askTutor(offTopic);
  if (!reply.refused || reply.answer !== REFUSAL_MESSAGE) throw new Error("expected refusal");
  console.log(`refusal path ✓ → "${reply.answer}"`);

  // 3. Configuration detection
  console.log(`tutorConfigured() → ${tutorConfigured()}`);

  // 4. API route auth gate (signed-out request)
  const res = await fetch("http://localhost:3000/api/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "What is double entry?" }),
  });
  console.log(`POST /api/tutor signed out → ${res.status} (expected 401)`);
  if (res.status !== 401) throw new Error("route should require auth");

  // 5. Signed-out /tutor page shows the sign-in pitch
  const page = await fetch("http://localhost:3000/tutor").then((r) => r.text());
  if (!page.includes("Meet your AI Tutor")) throw new Error("tutor landing missing");
  console.log("signed-out /tutor page renders sign-in pitch ✓");

  console.log("\nAll tutor pipeline checks passed.");
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
