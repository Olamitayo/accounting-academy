import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { gradeQuiz } from "@/lib/assessment";
import { awardAchievements } from "@/lib/achievements";

const bodySchema = z.object({
  quizId: z.string().min(1),
  answers: z.record(z.string(), z.string()),
});

/**
 * Grade a quiz submission. Guests get graded results (nothing persisted);
 * signed-in students also get an attempt saved for "review mistakes".
 */
export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const session = await auth();
  const result = await gradeQuiz(
    parsed.data.quizId,
    parsed.data.answers,
    session?.user?.id
  );
  if (!result) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  if (session?.user) await awardAchievements(session.user.id);
  return NextResponse.json({ ...result, saved: Boolean(session?.user) });
}
