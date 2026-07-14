import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { askTutor, tutorConfigured, type TutorTurn } from "@/lib/rag/tutor";

const bodySchema = z.object({
  message: z.string().trim().min(1).max(2000),
  conversationId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in to use the AI Tutor." }, { status: 401 });
  }

  if (!tutorConfigured()) {
    return NextResponse.json(
      { error: "The AI Tutor isn't configured yet — add ANTHROPIC_API_KEY to the server environment." },
      { status: 503 }
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { message, conversationId } = parsed.data;

  try {
    // Load (or start) the user's conversation; ownership enforced by userId.
    let conversation = conversationId
      ? await prisma.tutorConversation.findFirst({
          where: { id: conversationId, userId: session.user.id },
          include: { messages: { orderBy: { createdAt: "asc" } } },
        })
      : null;
    if (!conversation) {
      conversation = await prisma.tutorConversation.create({
        data: { userId: session.user.id, title: message.slice(0, 80) },
        include: { messages: true },
      });
    }

    const history: TutorTurn[] = conversation.messages.map((m) => ({
      role: m.role === "USER" ? "user" : "assistant",
      content: m.content,
    }));

    const reply = await askTutor(message, history);

    await prisma.tutorMessage.createMany({
      data: [
        { conversationId: conversation.id, role: "USER", content: message },
        {
          conversationId: conversation.id,
          role: "ASSISTANT",
          content: reply.answer,
          citations: reply.citations,
        },
      ],
    });

    return NextResponse.json({
      conversationId: conversation.id,
      answer: reply.answer,
      citations: reply.citations,
      refused: reply.refused,
    });
  } catch (err) {
    console.error("[tutor]", err);
    return NextResponse.json(
      { error: "The tutor hit a problem answering that — please try again." },
      { status: 500 }
    );
  }
}
