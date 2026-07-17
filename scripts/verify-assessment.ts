/**
 * Smoke test for the assessment pipeline: npx tsx scripts/verify-assessment.ts
 * Requires db + dev server running, seeded content.
 */
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { getQuizForTaking, gradeQuiz, getRecentAttempts } from "../src/lib/assessment";

async function main() {
  const quiz = await prisma.quiz.findFirstOrThrow({
    where: { title: { contains: "Double Entry" } },
    include: { questions: { include: { question: { include: { options: true } } } } },
  });

  // 1. Client payload must not leak answers
  const takeable = await getQuizForTaking(quiz.id);
  const payload = JSON.stringify(takeable);
  for (const leak of ["isCorrect", "solution", "explanation"]) {
    if (payload.includes(leak)) throw new Error(`client payload leaks "${leak}"`);
  }
  console.log(`client payload clean (no answers/solutions) ✓ — ${takeable!.questions.length} questions`);

  // 2. Grade all-correct via the HTTP API as a guest
  const correct: Record<string, string> = {};
  for (const qq of quiz.questions) {
    correct[qq.question.id] = qq.question.options.find((o) => o.isCorrect)!.label;
  }
  const res = await fetch("http://localhost:3000/api/quiz/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quizId: quiz.id, answers: correct }),
  });
  const perfect = await res.json();
  console.log(`guest all-correct → ${res.status}, score ${perfect.scorePct}%, saved=${perfect.saved}`);
  if (perfect.scorePct !== 100 || perfect.saved !== false) throw new Error("guest grading wrong");

  // 3. One wrong answer → expected score and review data
  const firstQ = quiz.questions[0].question;
  const wrongLabel = firstQ.options.find((o) => !o.isCorrect)!.label;
  const oneWrong = { ...correct, [firstQ.id]: wrongLabel };
  const res2 = await fetch("http://localhost:3000/api/quiz/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quizId: quiz.id, answers: oneWrong }),
  });
  const partial = await res2.json();
  const expected = Math.round(((quiz.questions.length - 1) / quiz.questions.length) * 100);
  console.log(`one-wrong → score ${partial.scorePct}% (expected ${expected}%)`);
  if (partial.scorePct !== expected) throw new Error("partial grading wrong");
  const reviewed = partial.results.find((r: { questionId: string }) => r.questionId === firstQ.id);
  if (reviewed.isCorrect || !reviewed.solution || reviewed.correctLabel === wrongLabel) {
    throw new Error("review data wrong");
  }
  console.log(`review shows correct answer (${reviewed.correctLabel}) + solution ✓`);

  // 4. Signed-in grading persists an attempt (direct call with the dev user)
  const user = await prisma.user.findFirstOrThrow({ where: { email: "adaeze.test@example.com" } });
  const graded = await gradeQuiz(quiz.id, oneWrong, user.id);
  if (!graded?.attemptId) throw new Error("attempt not persisted");
  const attempts = await getRecentAttempts(user.id);
  const found = attempts.find((a) => a.id === graded.attemptId);
  if (!found || found.scorePct !== expected) throw new Error("attempt not retrievable");
  console.log(`signed-in attempt persisted (${found.quiz.title}, ${found.scorePct}%) ✓`);

  // 5. Pages render
  for (const path of ["/practice", `/practice/${quiz.id}`, "/flashcards", "/flashcards/the-double-entry-principle"]) {
    const page = await fetch(`http://localhost:3000${path}`);
    console.log(`GET ${path} → ${page.status}`);
    if (page.status !== 200) throw new Error(`${path} returned ${page.status}`);
  }

  console.log("\nAll assessment checks passed.");
}

main()
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
