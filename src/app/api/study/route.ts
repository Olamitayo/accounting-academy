import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { runStudyTool, studyConfigured } from "@/lib/study";

const bodySchema = z.object({
  lessonId: z.string().min(1),
  tool: z.enum(["summary", "flashcards", "mcq", "essay", "steps"]),
  question: z.string().trim().max(1000).optional(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in to use Study Mode." }, { status: 401 });
  }

  if (!studyConfigured()) {
    return NextResponse.json(
      { error: "AI Study Mode isn't configured yet — add ANTHROPIC_API_KEY to the server environment." },
      { status: 503 }
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const result = await runStudyTool(
      parsed.data.lessonId,
      parsed.data.tool,
      parsed.data.question
    );
    if ("error" in result) {
      return NextResponse.json(result, { status: 422 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[study]", err);
    return NextResponse.json(
      { error: "Study Mode hit a problem — please try again." },
      { status: 500 }
    );
  }
}
