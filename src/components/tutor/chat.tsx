"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Bot, Library, Loader2, Plus, SendHorizonal, User } from "lucide-react";
import type { Citation } from "@/lib/rag/tutor";
import { Markdown } from "@/components/lesson/markdown";
import { Button } from "@/components/ui/button";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
};

const SUGGESTIONS = [
  "Explain double entry with a Nigerian example",
  "What is the accounting equation?",
  "Distinguish bookkeeping from accounting",
  "Who are the users of accounting information?",
];

function CitationList({ citations }: { citations: Citation[] }) {
  if (citations.length === 0) return null;
  return (
    <div className="mt-3 border-t border-border pt-3">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Library className="size-3.5" />
        Sources
      </p>
      <ul className="mt-2 space-y-1.5">
        {citations.map((citation) => (
          <li key={citation.index} className="text-xs text-muted-foreground">
            <span className="mr-1.5 rounded bg-muted px-1.5 py-0.5 font-mono">
              {citation.index}
            </span>
            <Link href={citation.url} className="font-medium text-primary hover:underline">
              {citation.lessonTitle}
            </Link>
            <span> — {citation.heading}</span>
            {citation.sources.length > 0 && (
              <span className="mt-0.5 block pl-7 italic">
                {citation.sources.join(" · ")}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TutorChat({
  initialMessages,
  initialConversationId,
}: {
  initialMessages: ChatMessage[];
  initialConversationId: string | null;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send(text: string) {
    const question = text.trim();
    if (!question || pending) return;
    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setPending(true);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, conversationId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, citations: data.citations },
      ]);
    } catch {
      setError("Network problem — check your connection and try again.");
    } finally {
      setPending(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  function newChat() {
    setMessages([]);
    setConversationId(null);
    setError(null);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Answers come only from our verified lessons — with sources cited.
        </p>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={newChat}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Plus className="size-3.5" />
            New chat
          </button>
        )}
      </div>

      <div className="mt-4 flex-1 space-y-4">
        {messages.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center">
            <Bot className="mx-auto size-8 text-muted-foreground" />
            <h2 className="mt-3 font-semibold">Ask me anything from the curriculum</h2>
            <ul className="mx-auto mt-4 flex max-w-xl flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {messages.map((message, i) =>
          message.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="flex max-w-[85%] items-start gap-2.5">
                <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                  {message.content}
                </div>
                <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted">
                  <User className="size-3.5 text-muted-foreground" />
                </span>
              </div>
            </div>
          ) : (
            <div key={i} className="flex items-start gap-2.5">
              <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Bot className="size-3.5 text-primary" />
              </span>
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3">
                <Markdown className="prose-sm">{message.content}</Markdown>
                <CitationList citations={message.citations ?? []} />
              </div>
            </div>
          )
        )}

        {pending && (
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Checking the knowledge base…
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        className="sticky bottom-4 mt-6 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about any topic — e.g. “What is depreciation?”"
          aria-label="Ask the AI tutor"
          className="h-12 w-full rounded-xl border border-border bg-card px-4 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="submit" disabled={pending || !input.trim()} aria-label="Send">
          <SendHorizonal className="size-4" />
        </Button>
      </form>
    </div>
  );
}
