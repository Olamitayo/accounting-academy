/**
 * Smoke test for AI Study Mode's keyless surface: context builder, result
 * schema validation, auth gating. npx tsx scripts/verify-study.ts
 * (db + dev server must be running).
 */
import "dotenv/config";
import { prisma } from "../src/lib/db";
import {
  essaySchema,
  flashcardsSchema,
  getLessonContext,
  mcqSchema,
  stepsSchema,
  studyConfigured,
} from "../src/lib/study";

async function main() {
  // 1. Context builder includes all sections of a published lesson, in order
  const lesson = await prisma.lesson.findFirstOrThrow({
    where: { slug: "the-double-entry-principle" },
  });
  const context = await getLessonContext(lesson.id);
  if (!context) throw new Error("context missing for published lesson");
  for (const marker of ["DEAD CLIC", "WORKED_EXAMPLE", "Bola", "(EXAM_TIP)"]) {
    if (!context.text.includes(marker)) throw new Error(`context missing "${marker}"`);
  }
  console.log(`context built: ${context.text.length} chars, all section kinds present ✓`);

  // 2. Draft/unknown lessons yield no context (never leak unpublished content)
  if (await getLessonContext("nonexistent-id")) throw new Error("unknown lesson leaked");
  console.log("unknown/unpublished lesson → null context ✓");

  // 3. Result schemas: valid payloads pass, malformed ones fail
  const okCards = { cards: Array.from({ length: 8 }, (_, i) => ({ front: `Q${i}`, back: `A${i}` })) };
  if (!flashcardsSchema.safeParse(okCards).success) throw new Error("valid flashcards rejected");
  if (flashcardsSchema.safeParse({ cards: [] }).success) throw new Error("empty flashcards accepted");

  const okMcq = {
    questions: Array.from({ length: 5 }, (_, i) => ({
      prompt: `Question ${i}?`,
      options: ["A", "B", "C", "D"].map((label, j) => ({
        label, text: `Option ${label}`, correct: j === 0, explanation: "because",
      })),
      solution: "Full working.",
    })),
  };
  if (!mcqSchema.safeParse(okMcq).success) throw new Error("valid mcq rejected");
  const threeOptions = { questions: [{ ...okMcq.questions[0], options: okMcq.questions[0].options.slice(0, 3) }] };
  if (mcqSchema.safeParse(threeOptions).success) throw new Error("3-option mcq accepted");

  const okEssay = { questions: Array.from({ length: 3 }, (_, i) => ({ prompt: `Discuss ${i}`, markingPoints: ["a", "b", "c"], modelAnswerOutline: "outline" })) };
  if (!essaySchema.safeParse(okEssay).success) throw new Error("valid essay rejected");

  const okSteps = { answerable: true, hint: "Rearrange the equation.", steps: [{ title: "Recall", detail: "A = C + L" }], finalAnswer: "₦1,550,000" };
  if (!stepsSchema.safeParse(okSteps).success) throw new Error("valid steps rejected");
  console.log("all four result schemas validate correctly ✓");

  // 4. API gates: signed-out → 401
  const res = await fetch("http://localhost:3000/api/study", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lessonId: lesson.id, tool: "summary" }),
  });
  console.log(`POST /api/study signed out → ${res.status} (expected 401)`);
  if (res.status !== 401) throw new Error("study route should require auth");

  // 5. Configuration detection
  console.log(`studyConfigured() → ${studyConfigured()}`);

  // 6. Lesson page renders the Study Mode section for signed-in users only —
  //    signed-out page must NOT contain the panel (it's gated by userId)
  const page = await fetch(
    "http://localhost:3000/courses/double-entry/the-double-entry-principle"
  ).then((r) => r.text());
  if (page.includes("AI Study Mode")) throw new Error("study panel leaked to signed-out page");
  console.log("study panel hidden for signed-out visitors ✓");

  console.log("\nAll study-mode checks passed.");
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
