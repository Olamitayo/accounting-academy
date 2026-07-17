"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RotateCcw,
  Timer,
  XCircle,
} from "lucide-react";
import type { QuizResult, TakeableQuiz } from "@/lib/assessment";
import { Markdown } from "@/components/lesson/markdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function QuizPlayer({ quiz, signedIn }: { quiz: TakeableQuiz; signedIn: boolean }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<(QuizResult & { saved: boolean }) | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(
    quiz.timeLimitMin ? quiz.timeLimitMin * 60 : null
  );
  const submittedRef = useRef(false);

  const submit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: quiz.id, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Submission failed.");
        submittedRef.current = false;
        return;
      }
      setResult(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Network problem — your answers are still here, try again.");
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }, [quiz.id, answers]);

  // Countdown for timed quizzes; auto-submit on the tick that reaches zero.
  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0 || result) return;
    const t = setTimeout(() => {
      setSecondsLeft(secondsLeft - 1);
      if (secondsLeft - 1 <= 0) submit();
    }, 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, result, submit]);

  function restart() {
    setAnswers({});
    setCurrent(0);
    setResult(null);
    setShowHint(false);
    setError(null);
    submittedRef.current = false;
    setSecondsLeft(quiz.timeLimitMin ? quiz.timeLimitMin * 60 : null);
  }

  // ── Results view ───────────────────────────────────────────────────────
  if (result) {
    return (
      <div>
        <div
          className={cn(
            "rounded-2xl border p-6 text-center sm:p-8",
            result.passed
              ? "border-primary/40 bg-primary/5"
              : "border-red-500/40 bg-red-500/5"
          )}
        >
          <p className="text-5xl font-bold tracking-tight">{result.scorePct}%</p>
          <p className="mt-2 font-medium">
            {result.correctCount} of {result.total} correct —{" "}
            {result.passed ? "passed" : "below the pass mark"} ({quiz.passMarkPct}% to pass)
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.saved
              ? "Saved to your dashboard for review."
              : "Sign in before your next attempt to track your progress."}
          </p>
          <Button onClick={restart} variant="outline" className="mt-5">
            <RotateCcw className="size-4" />
            Try again
          </Button>
        </div>

        <h2 className="mt-8 text-lg font-semibold">Review your answers</h2>
        <ol className="mt-4 space-y-4">
          {result.results.map((r, i) => (
            <li key={r.questionId} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-2.5">
                {r.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                ) : (
                  <XCircle className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {i + 1}. {r.prompt}
                  </p>
                  <p className="mt-2 text-sm">
                    Your answer:{" "}
                    <span className={r.isCorrect ? "font-semibold text-primary" : "font-semibold text-red-600 dark:text-red-400"}>
                      {r.selected ?? "— (unanswered)"}
                    </span>
                    {!r.isCorrect && (
                      <span>
                        {" "}· Correct answer: <span className="font-semibold text-primary">{r.correctLabel}</span>
                      </span>
                    )}
                  </p>
                  {r.selectedExplanation && (
                    <p className="mt-1.5 text-sm text-muted-foreground">{r.selectedExplanation}</p>
                  )}
                  <div className="mt-3 rounded-lg bg-muted/50 p-3">
                    <Markdown className="prose-sm">{r.solution}</Markdown>
                  </div>
                  {r.lessonUrl && (
                    <Link href={r.lessonUrl} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
                      Revise: {r.lessonTitle}
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  // ── Question view ──────────────────────────────────────────────────────
  const question = quiz.questions[current];
  const answered = Object.keys(answers).length;
  const isLast = current === quiz.questions.length - 1;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Question {current + 1} of {quiz.questions.length} · {answered} answered
        </p>
        {secondsLeft !== null && (
          <p
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-sm font-semibold",
              secondsLeft <= 60 ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-muted text-muted-foreground"
            )}
            aria-live="polite"
          >
            <Timer className="size-4" />
            {formatClock(secondsLeft)}
          </p>
        )}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${((current + 1) / quiz.questions.length) * 100}%` }}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <p className="text-base font-medium sm:text-lg">{question.prompt}</p>
        {question.examSource && (
          <p className="mt-1 text-xs text-muted-foreground">{question.examSource}</p>
        )}

        <div role="radiogroup" aria-label="Answer options" className="mt-5 space-y-2.5">
          {question.options.map((option) => {
            const selected = answers[question.id] === option.label;
            return (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setAnswers((prev) => ({ ...prev, [question.id]: option.label }));
                  setShowHint(false);
                }}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors",
                  selected
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:border-primary/40"
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  {option.label}
                </span>
                {option.text}
              </button>
            );
          })}
        </div>

        {question.hints.length > 0 && (
          <div className="mt-4">
            {showHint ? (
              <p className="flex items-start gap-2 rounded-lg bg-accent/10 px-3 py-2.5 text-sm">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" />
                {question.hints[0]}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                <Lightbulb className="size-4" />
                Need a hint?
              </button>
            )}
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => { setCurrent((c) => c - 1); setShowHint(false); }}
          disabled={current === 0 || submitting}
        >
          <ArrowLeft className="size-4" />
          Previous
        </Button>
        {isLast ? (
          <Button onClick={submit} disabled={submitting || answered === 0}>
            {submitting && <Loader2 className="size-4 animate-spin" />}
            Submit answers
          </Button>
        ) : (
          <Button
            onClick={() => { setCurrent((c) => c + 1); setShowHint(false); }}
            disabled={submitting}
          >
            Next
            <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
      {!signedIn && (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          You can practice as a guest —{" "}
          <Link href="/sign-in" className="text-primary hover:underline">sign in</Link>{" "}
          to save your scores and review mistakes later.
        </p>
      )}
    </div>
  );
}
