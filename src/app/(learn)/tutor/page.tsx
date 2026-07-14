import Link from "next/link";
import type { Metadata } from "next";
import { Bot } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buttonClasses } from "@/components/ui/button";
import { TutorChat, type ChatMessage } from "@/components/tutor/chat";
import type { Citation } from "@/lib/rag/tutor";

export const metadata: Metadata = {
  title: "AI Tutor",
  description:
    "Ask anything from the accounting curriculum — answers come only from verified lessons, with sources cited.",
};

export default async function TutorPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10">
          <Bot className="size-7 text-primary" />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">Meet your AI Tutor</h1>
        <p className="mt-3 text-muted-foreground">
          Ask anything from double entry to IFRS. Every answer comes only from
          our verified lessons and cites its sources — and when we don&apos;t
          know, we say so instead of guessing.
        </p>
        <Link
          href="/sign-in?callbackUrl=%2Ftutor"
          className={buttonClasses({ size: "lg", className: "mt-8" })}
        >
          Sign in to start asking
        </Link>
      </div>
    );
  }

  // Resume the student's most recent conversation.
  const conversation = await prisma.tutorConversation.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  const initialMessages: ChatMessage[] = (conversation?.messages ?? []).map((m) => ({
    role: m.role === "USER" ? "user" : "assistant",
    content: m.content,
    citations: (m.citations as Citation[] | null) ?? undefined,
  }));

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">AI Tutor</h1>
      <div className="mt-4 flex-1">
        <TutorChat
          initialMessages={initialMessages}
          initialConversationId={conversation?.id ?? null}
        />
      </div>
    </div>
  );
}
