/**
 * Database seed — loads the curriculum (subjects → modules → lessons →
 * sections), scholarship (authors, books, standards, references) and
 * glossary. Idempotent for dev: wipes content tables first, never touches
 * users or their data.
 *
 *   npm run db:seed
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { AUTHORS, BOOKS, GLOSSARY, STANDARDS, SUBJECTS } from "./seed-content";
import { FLASHCARDS, QUESTIONS, QUIZZES } from "./seed-assessment";
import { ACHIEVEMENT_DEFINITIONS } from "../src/lib/achievements";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  console.log("Seeding curriculum …");

  // Content tables only — user accounts survive reseeding. (Quiz attempts are
  // tied to quiz/question rows, so a reseed does reset attempt history.)
  await prisma.subject.deleteMany(); // cascades modules → lessons → sections/refs
  await prisma.quiz.deleteMany(); // lessonId is SetNull, so delete explicitly
  await prisma.question.deleteMany();
  await prisma.glossaryTerm.deleteMany();
  await prisma.book.deleteMany();
  await prisma.author.deleteMany();
  await prisma.standard.deleteMany();

  // Scholarship
  const authorIds = new Map<string, string>();
  for (const author of AUTHORS) {
    const row = await prisma.author.create({ data: { name: author.name } });
    authorIds.set(author.key, row.id);
  }

  const bookIds = new Map<string, string>();
  for (const book of BOOKS) {
    const row = await prisma.book.create({
      data: {
        title: book.title,
        edition: book.edition,
        publisher: book.publisher,
        year: book.year,
        authorId: authorIds.get(book.author),
      },
    });
    bookIds.set(book.key, row.id);
  }

  const standardIds = new Map<string, string>();
  for (const std of STANDARDS) {
    const row = await prisma.standard.create({
      data: { code: std.code, body: std.body, title: std.title, summary: std.summary },
    });
    standardIds.set(std.code, row.id);
  }

  // Glossary
  const glossaryIds = new Map<string, string>();
  for (const term of GLOSSARY) {
    const row = await prisma.glossaryTerm.create({
      data: {
        slug: term.slug,
        term: term.term,
        definition: term.definition,
        example: "example" in term ? term.example : undefined,
      },
    });
    glossaryIds.set(term.slug, row.id);
  }

  // Curriculum
  const lessonIds = new Map<string, string>();
  let subjectOrder = 0;
  let lessonCount = 0;
  for (const subject of SUBJECTS) {
    const subjectRow = await prisma.subject.create({
      data: {
        slug: subject.slug,
        title: subject.title,
        description: subject.description,
        iconKey: subject.iconKey,
        order: subjectOrder++,
      },
    });

    let moduleOrder = 0;
    for (const mod of subject.modules) {
      const moduleRow = await prisma.module.create({
        data: {
          subjectId: subjectRow.id,
          slug: mod.slug,
          title: mod.title,
          description: mod.description,
          order: moduleOrder++,
          tracks: mod.tracks,
        },
      });

      let lessonOrder = 0;
      for (const lesson of mod.lessons) {
        const lessonRow = await prisma.lesson.create({
          data: {
            moduleId: moduleRow.id,
            slug: lesson.slug,
            title: lesson.title,
            summary: lesson.summary,
            estMinutes: lesson.estMinutes,
            order: lessonOrder++,
            status: "PUBLISHED",
            publishedAt: new Date(),
            sections: {
              create: lesson.sections.map((section, i) => ({
                kind: section.kind,
                heading: section.heading,
                body: section.body,
                order: i,
              })),
            },
            references: {
              create: (lesson.references ?? []).map((ref) => ({
                bookId: ref.book ? bookIds.get(ref.book) : undefined,
                standardId: ref.standard ? standardIds.get(ref.standard) : undefined,
                chapter: ref.chapter,
                note: ref.note,
              })),
            },
            glossaryTerms: {
              connect: (lesson.glossary ?? []).map((slug) => ({
                id: glossaryIds.get(slug)!,
              })),
            },
          },
        });
        lessonIds.set(lesson.slug, lessonRow.id);
        lessonCount++;
      }
    }
  }

  // Assessment: question bank → quizzes → flashcards
  const questionIds = new Map<string, string>();
  for (const q of QUESTIONS) {
    const row = await prisma.question.create({
      data: {
        lessonId: lessonIds.get(q.lesson),
        kind: "MCQ",
        difficulty: q.difficulty ?? "FOUNDATION",
        tracks: q.tracks ?? [],
        prompt: q.prompt,
        solution: q.solution,
        hints: q.hints ?? [],
        examSource: q.examSource,
        status: "PUBLISHED",
        options: {
          create: q.options.map((o) => ({
            label: o.label,
            text: o.text,
            isCorrect: o.correct ?? false,
            explanation: o.explanation,
          })),
        },
      },
    });
    questionIds.set(q.key, row.id);
  }

  for (const quiz of QUIZZES) {
    await prisma.quiz.create({
      data: {
        lessonId: quiz.lesson ? lessonIds.get(quiz.lesson) : undefined,
        kind: quiz.kind,
        title: quiz.title,
        description: quiz.description,
        timeLimitMin: quiz.timeLimitMin,
        passMarkPct: quiz.passMarkPct ?? 50,
        status: "PUBLISHED",
        questions: {
          create: quiz.questions.map((key, i) => ({
            questionId: questionIds.get(key)!,
            order: i,
          })),
        },
      },
    });
  }

  for (const [i, card] of FLASHCARDS.entries()) {
    const lessonId = lessonIds.get(card.lesson);
    if (!lessonId) continue;
    await prisma.flashcard.create({
      data: { lessonId, front: card.front, back: card.back, order: i },
    });
  }

  // Achievements: upsert (never delete) so earned badges survive reseeding.
  for (const def of ACHIEVEMENT_DEFINITIONS) {
    await prisma.achievement.upsert({
      where: { slug: def.slug },
      create: def,
      update: { title: def.title, description: def.description, iconKey: def.iconKey },
    });
  }

  console.log(
    `Seeded ${SUBJECTS.length} subjects, ${SUBJECTS.reduce((n, s) => n + s.modules.length, 0)} modules, ${lessonCount} lessons, ${GLOSSARY.length} glossary terms, ${BOOKS.length} books, ${STANDARDS.length} standards, ${QUESTIONS.length} questions, ${QUIZZES.length} quizzes, ${FLASHCARDS.length} flashcards, ${ACHIEVEMENT_DEFINITIONS.length} achievements.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
