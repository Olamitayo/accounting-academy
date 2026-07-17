"use client";

import { useState } from "react";
import {
  BookOpenCheck,
  Brain,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Lightbulb,
  ListChecks,
  Loader2,
  PenLine,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Markdown } from "@/components/lesson/markdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Tool = "summary" | "flashcards" | "mcq" | "essay" | "steps";
type FlashcardsResult = { tool: "flashcards"; cards: Array<{ front: string; back: string }> };
type McqResult = {
  tool: "mcq";
  questions: Array<{
    prompt: string;
    options: Array<{ label: string; text: string; correct: boolean; explanation: string }>;
    solution: string;
  }>;
};
type EssayResult = {
  tool: "essay";
  questions: Array<{ prompt: string; markingPoints: string[]; modelAnswerOutline: string }>;
};
type StepsResult = {
  tool: "steps";
  answerable: boolean;
  hint: string;
  steps: Array<{ title: string; detail: string }>;
  finalAnswer: string;
};
type Result = { tool: "summary"; markdown: string } | FlashcardsResult | McqResult | EssayResult | StepsResult;
type Results = {
  summary?: Extract<Result, { tool: "summary" }>;
  flashcards?: FlashcardsResult;
  mcq?: McqResult;
  essay?: EssayResult;
  steps?: StepsResult;
};

const tools: Array<{ id: Exclude<Tool, "steps">; label: string; description: string; icon: typeof BookOpenCheck }> = [
  { id: "summary", label: "Revision notes", description: "A two-minute recap", icon: BookOpenCheck },
  { id: "flashcards", label: "Flashcards", description: "Test key facts", icon: Brain },
  { id: "mcq", label: "Practice MCQs", description: "Exam-style questions", icon: CircleHelp },
  { id: "essay", label: "Essay practice", description: "Questions and marking points", icon: PenLine },
];

function GeneratedFlashcards({ cards }: { cards: FlashcardsResult["cards"] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];

  function move(delta: number) {
    setFlipped(false);
    setIndex((current) => (current + delta + cards.length) % cards.length);
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground">Card {index + 1} of {cards.length}</p>
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        className="mt-3 flex min-h-48 w-full items-center justify-center rounded-xl border border-border bg-card p-6 text-center transition-colors hover:border-primary/50"
        aria-label={flipped ? "Show flashcard question" : "Show flashcard answer"}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {flipped ? "Answer" : "Question — tap to reveal"}
          </p>
          <p className={cn("mt-3", flipped ? "text-base" : "text-lg font-semibold")}>{flipped ? card.back : card.front}</p>
        </div>
      </button>
      <div className="mt-4 flex justify-between">
        <Button variant="outline" size="sm" onClick={() => move(-1)}><ChevronLeft className="size-4" />Previous</Button>
        <Button size="sm" onClick={() => move(1)}>Next<ChevronRight className="size-4" /></Button>
      </div>
    </div>
  );
}

function GeneratedMcqs({ questions }: { questions: McqResult["questions"] }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  return (
    <ol className="space-y-5">
      {questions.map((question, index) => {
        const answer = answers[index];
        return (
          <li key={question.prompt} className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <p className="font-medium">{index + 1}. {question.prompt}</p>
            <div className="mt-4 space-y-2">
              {question.options.map((option) => {
                const selected = answer === option.label;
                const showFeedback = Boolean(answer);
                return (
                  <button
                    key={option.label}
                    type="button"
                    disabled={showFeedback}
                    onClick={() => setAnswers((current) => ({ ...current, [index]: option.label }))}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors disabled:cursor-default",
                      showFeedback && option.correct && "border-primary/50 bg-primary/10",
                      showFeedback && selected && !option.correct && "border-red-500/50 bg-red-500/5",
                      !showFeedback && "border-border hover:border-primary/50"
                    )}
                  >
                    <span className="font-semibold text-muted-foreground">{option.label}.</span>{option.text}
                  </button>
                );
              })}
            </div>
            {answer && (
              <div className="mt-4 rounded-lg bg-muted/70 p-3 text-sm">
                <p className="font-medium">{question.options.find((option) => option.label === answer)?.correct ? "Correct." : "Review the answer."}</p>
                <p className="mt-1 text-muted-foreground">{question.options.find((option) => option.label === answer)?.explanation}</p>
                <p className="mt-3 border-t border-border pt-3"><span className="font-medium">Solution: </span>{question.solution}</p>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function StudyMode({ lessonId }: { lessonId: string }) {
  const [activeTool, setActiveTool] = useState<Tool>("summary");
  const [results, setResults] = useState<Results>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState("");

  async function generate(tool = activeTool) {
    if (pending || (tool === "steps" && !question.trim())) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, tool, ...(tool === "steps" ? { question: question.trim() } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Study Mode could not generate this yet.");
        return;
      }
      setResults((current) => ({ ...current, [tool]: data as Results[typeof tool] }));
    } catch {
      setError("Network problem — please check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  const result = results[activeTool];
  return (
    <section className="mt-10 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-6" aria-labelledby="study-mode-title">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Sparkles className="size-5" /></span>
        <div>
          <h2 id="study-mode-title" className="text-lg font-semibold">AI Study Mode</h2>
          <p className="mt-1 text-sm text-muted-foreground">Create revision material from this lesson only. Check it against your notes before an exam.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return <button key={tool.id} type="button" onClick={() => { setActiveTool(tool.id); setError(null); }} className={cn("flex items-start gap-3 rounded-xl border p-3 text-left transition-colors", active ? "border-primary bg-card" : "border-border bg-background/50 hover:border-primary/50")}>
            <Icon className="mt-0.5 size-4 shrink-0 text-primary" /><span><span className="block text-sm font-medium">{tool.label}</span><span className="block text-xs text-muted-foreground">{tool.description}</span></span>
          </button>;
        })}
      </div>

      <div className="mt-3 rounded-xl border border-border bg-background/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium">{tools.find((tool) => tool.id === activeTool)?.label}</p>
          <Button size="sm" onClick={() => generate()} disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : result ? <RotateCcw className="size-4" /> : <Sparkles className="size-4" />}
            {pending ? "Creating…" : result ? "Create again" : "Create"}
          </Button>
        </div>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-3 py-2.5 text-sm text-red-600 dark:text-red-400">{error}</p>}
        {result?.tool === "summary" && <Markdown className="mt-5 prose-sm">{result.markdown}</Markdown>}
        {result?.tool === "flashcards" && <div className="mt-5"><GeneratedFlashcards cards={result.cards} /></div>}
        {result?.tool === "mcq" && <div className="mt-5"><GeneratedMcqs questions={result.questions} /></div>}
        {result?.tool === "essay" && <ol className="mt-5 space-y-4">{result.questions.map((item, index) => <li key={item.prompt} className="rounded-xl border border-border bg-card p-4"><p className="font-medium">{index + 1}. {item.prompt}</p><p className="mt-3 text-sm font-medium">Marking points</p><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{item.markingPoints.map((point) => <li key={point}>{point}</li>)}</ul><p className="mt-3 border-t border-border pt-3 text-sm"><span className="font-medium">Model outline: </span>{item.modelAnswerOutline}</p></li>)}</ol>}
        {!result && !pending && <p className="mt-4 text-sm text-muted-foreground">Choose Create to generate a fresh, lesson-grounded study aid.</p>}
      </div>

      <div className="mt-3 rounded-xl border border-border bg-background/70 p-4 sm:p-5">
        <div className="flex items-start gap-3"><span className="rounded-lg bg-accent/10 p-2 text-accent"><ListChecks className="size-4" /></span><div><p className="font-medium">Work through a question</p><p className="mt-0.5 text-sm text-muted-foreground">Ask for a hint and complete, step-by-step working from this lesson.</p></div></div>
        <textarea value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={1000} placeholder="e.g. How do I prepare the journal entries in the worked example?" className="mt-4 min-h-24 w-full rounded-lg border border-border bg-card p-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Question for a step-by-step walkthrough" />
        <div className="mt-3 flex justify-end"><Button size="sm" onClick={() => generate("steps")} disabled={pending || !question.trim()}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Lightbulb className="size-4" />}Show the steps</Button></div>
        {results.steps && <div className="mt-5 border-t border-border pt-4">{results.steps.answerable ? <><p className="rounded-lg bg-accent/10 px-3 py-2.5 text-sm"><span className="font-medium">Hint: </span>{results.steps.hint}</p><ol className="mt-4 space-y-3">{results.steps.steps.map((step, index) => <li key={`${step.title}-${index}`} className="flex gap-3"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{index + 1}</span><div><p className="font-medium">{step.title}</p><p className="mt-0.5 text-sm text-muted-foreground">{step.detail}</p></div></li>)}</ol><p className="mt-4 rounded-lg border border-primary/25 bg-primary/5 p-3 text-sm"><span className="font-medium">Final answer: </span>{results.steps.finalAnswer}</p></> : <p className="text-sm text-muted-foreground">{results.steps.hint}</p>}</div>}
      </div>
    </section>
  );
}
