import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { prisma } from "@/lib/db";

/**
 * AI Study Mode: generation tools grounded in a single lesson.
 *
 * Unlike the tutor (which retrieves across the knowledge base), study mode
 * always works from the full text of one lesson, so every artifact —
 * summary, flashcards, questions, workings — is grounded by construction.
 * Structured tools use JSON-schema-constrained output and are re-validated
 * with zod before anything reaches the client.
 */

export type StudyTool = "summary" | "flashcards" | "mcq" | "essay" | "steps";

export function studyConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const MODEL = process.env.TUTOR_MODEL ?? "claude-opus-4-8";

// ── Result schemas (validated after generation) ─────────────────────────────

export const flashcardsSchema = z.object({
  cards: z
    .array(z.object({ front: z.string().min(1), back: z.string().min(1) }))
    .min(4)
    .max(12),
});

export const mcqSchema = z.object({
  questions: z
    .array(
      z.object({
        prompt: z.string().min(1),
        options: z
          .array(
            z.object({
              label: z.string().min(1).max(2),
              text: z.string().min(1),
              correct: z.boolean(),
              explanation: z.string(),
            })
          )
          .length(4),
        solution: z.string().min(1),
      })
    )
    .min(3)
    .max(6),
});

export const essaySchema = z.object({
  questions: z
    .array(
      z.object({
        prompt: z.string().min(1),
        markingPoints: z.array(z.string().min(1)).min(3).max(8),
        modelAnswerOutline: z.string().min(1),
      })
    )
    .min(2)
    .max(4),
});

export const stepsSchema = z.object({
  answerable: z.boolean(),
  hint: z.string(),
  steps: z.array(z.object({ title: z.string(), detail: z.string() })),
  finalAnswer: z.string(),
});

export type StudyResult =
  | { tool: "summary"; markdown: string }
  | ({ tool: "flashcards" } & z.infer<typeof flashcardsSchema>)
  | ({ tool: "mcq" } & z.infer<typeof mcqSchema>)
  | ({ tool: "essay" } & z.infer<typeof essaySchema>)
  | ({ tool: "steps" } & z.infer<typeof stepsSchema>);

// ── Lesson context ──────────────────────────────────────────────────────────

const MAX_CONTEXT_CHARS = 24_000;

export async function getLessonContext(lessonId: string) {
  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, status: "PUBLISHED" },
    include: {
      module: { select: { title: true } },
      sections: { orderBy: { order: "asc" } },
    },
  });
  if (!lesson) return null;
  const body = lesson.sections
    .map((s) => `## ${s.heading ?? s.kind} (${s.kind})\n${s.body}`)
    .join("\n\n")
    .slice(0, MAX_CONTEXT_CHARS);
  return {
    title: lesson.title,
    module: lesson.module.title,
    text: `# ${lesson.title} (module: ${lesson.module.title})\n\n${body}`,
  };
}

// ── Generation ──────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are the Study Assistant for Accounting Scholar Nigeria. You help students revise ONE lesson at a time.

STRICT GROUNDING RULES:
1. Work only from the lesson text in the <lesson> block. Never introduce facts, figures, standards or methods that are not in it.
2. Keep the lesson's Nigerian flavour: Naira amounts, Nigerian businesses and exam bodies (WAEC, ICAN, ANAN, ATSWA).
3. Write in the simplest language that stays academically accurate — like an experienced lecturer.
4. When producing JSON, follow the requested schema exactly.`;

type ToolSpec = {
  instruction: string;
  schema?: Record<string, unknown>;
};

const TOOL_SPECS: Record<Exclude<StudyTool, "steps">, ToolSpec> = {
  summary: {
    instruction:
      "Summarise this lesson as revision notes a student can read in two minutes. Use Markdown: a one-sentence overview, then short sections with bullet points, keeping key definitions, formulas, mnemonics and one worked figure if the lesson has one. End with a 'Remember for the exam' list of 3 bullets.",
  },
  flashcards: {
    instruction:
      "Create 8 flashcards covering this lesson's most examinable points — definitions, formulas, rules and distinctions. Fronts are questions or prompts; backs are concise answers.",
    schema: {
      type: "object",
      properties: {
        cards: {
          type: "array",
          items: {
            type: "object",
            properties: { front: { type: "string" }, back: { type: "string" } },
            required: ["front", "back"],
            additionalProperties: false,
          },
        },
      },
      required: ["cards"],
      additionalProperties: false,
    },
  },
  mcq: {
    instruction:
      "Write 5 exam-style multiple-choice questions on this lesson (WAEC/ICAN style). Each has exactly 4 options labelled A-D with exactly one correct. Give every option an explanation of why it is right or wrong, and a full solution for the question.",
    schema: {
      type: "object",
      properties: {
        questions: {
          type: "array",
          items: {
            type: "object",
            properties: {
              prompt: { type: "string" },
              options: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    text: { type: "string" },
                    correct: { type: "boolean" },
                    explanation: { type: "string" },
                  },
                  required: ["label", "text", "correct", "explanation"],
                  additionalProperties: false,
                },
              },
              solution: { type: "string" },
            },
            required: ["prompt", "options", "solution"],
            additionalProperties: false,
          },
        },
      },
      required: ["questions"],
      additionalProperties: false,
    },
  },
  essay: {
    instruction:
      "Write 3 theory/essay questions on this lesson in Nigerian exam style ('State and explain…', 'Distinguish between…'). For each, give the marking points an examiner would award (as a list) and a short model answer outline.",
    schema: {
      type: "object",
      properties: {
        questions: {
          type: "array",
          items: {
            type: "object",
            properties: {
              prompt: { type: "string" },
              markingPoints: { type: "array", items: { type: "string" } },
              modelAnswerOutline: { type: "string" },
            },
            required: ["prompt", "markingPoints", "modelAnswerOutline"],
            additionalProperties: false,
          },
        },
      },
      required: ["questions"],
      additionalProperties: false,
    },
  },
};

const STEPS_SCHEMA = {
  type: "object",
  properties: {
    answerable: { type: "boolean" },
    hint: { type: "string" },
    steps: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, detail: { type: "string" } },
        required: ["title", "detail"],
        additionalProperties: false,
      },
    },
    finalAnswer: { type: "string" },
  },
  required: ["answerable", "hint", "steps", "finalAnswer"],
  additionalProperties: false,
};

function extractText(response: Anthropic.Message): string {
  return response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

export async function runStudyTool(
  lessonId: string,
  tool: StudyTool,
  question?: string
): Promise<StudyResult | { error: string }> {
  const context = await getLessonContext(lessonId);
  if (!context) return { error: "Lesson not found." };

  const client = new Anthropic(); // reads ANTHROPIC_API_KEY

  if (tool === "steps") {
    const q = question?.trim();
    if (!q) return { error: "Type the question or calculation you want walked through." };
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 16000,
      thinking: { type: "adaptive" },
      system: SYSTEM_PROMPT,
      output_config: { format: { type: "json_schema", schema: STEPS_SCHEMA } },
      messages: [
        {
          role: "user",
          content: `<lesson>\n${context.text}\n</lesson>\n\nA student studying this lesson asks: "${q}"\n\nIf this can be answered using ONLY the methods in the lesson, set answerable=true and produce: a one-sentence hint that nudges without giving the answer, then the full working as ordered steps (title + detail, showing every calculation), then the final answer. If it cannot be answered from this lesson, set answerable=false, explain briefly in "hint" which lesson topic it belongs to (empty steps, empty finalAnswer).`,
        },
      ],
    });
    const parsed = stepsSchema.safeParse(JSON.parse(extractText(response)));
    if (!parsed.success) return { error: "Generation failed validation — try again." };
    return { tool, ...parsed.data };
  }

  const spec = TOOL_SPECS[tool];
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: "adaptive" },
    system: SYSTEM_PROMPT,
    ...(spec.schema
      ? { output_config: { format: { type: "json_schema" as const, schema: spec.schema } } }
      : {}),
    messages: [
      {
        role: "user",
        content: `<lesson>\n${context.text}\n</lesson>\n\n${spec.instruction}`,
      },
    ],
  });

  const text = extractText(response);
  switch (tool) {
    case "summary":
      return { tool, markdown: text };
    case "flashcards": {
      const parsed = flashcardsSchema.safeParse(JSON.parse(text));
      if (!parsed.success) return { error: "Generation failed validation — try again." };
      return { tool, ...parsed.data };
    }
    case "mcq": {
      const parsed = mcqSchema.safeParse(JSON.parse(text));
      if (!parsed.success || parsed.data.questions.some((q) => q.options.filter((o) => o.correct).length !== 1)) {
        return { error: "Generation failed validation — try again." };
      }
      return { tool, ...parsed.data };
    }
    case "essay": {
      const parsed = essaySchema.safeParse(JSON.parse(text));
      if (!parsed.success) return { error: "Generation failed validation — try again." };
      return { tool, ...parsed.data };
    }
  }
}
