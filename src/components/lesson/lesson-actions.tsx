"use client";

import { useEffect, useState, useTransition } from "react";
import { Bookmark, CheckCircle2, Loader2 } from "lucide-react";
import {
  recordLessonVisit,
  setLessonComplete,
  toggleBookmark,
} from "@/lib/progress-actions";
import { cn } from "@/lib/utils";

/**
 * Bookmark + mark-complete controls on a lesson page, and the visit ping
 * that powers "continue learning". Rendered only for signed-in users.
 */
export function LessonActions({
  lessonId,
  path,
  initialBookmarked,
  initialCompleted,
}: {
  lessonId: string;
  path: string;
  initialBookmarked: boolean;
  initialCompleted: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [completed, setCompleted] = useState(initialCompleted);
  const [pending, startTransition] = useTransition();

  // Visit ping — once per page view.
  useEffect(() => {
    recordLessonVisit(lessonId);
  }, [lessonId]);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await toggleBookmark(lessonId, path);
            if ("bookmarked" in result) setBookmarked(result.bookmarked!);
          })
        }
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
          bookmarked
            ? "border-accent/50 bg-accent/10 text-accent"
            : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <Bookmark className={cn("size-4", bookmarked && "fill-current")} />
        {bookmarked ? "Bookmarked" : "Bookmark"}
      </button>

      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await setLessonComplete(lessonId, !completed, path);
            if ("completed" in result) setCompleted(result.completed!);
          })
        }
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
          completed
            ? "border-primary/50 bg-primary/10 text-primary"
            : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <CheckCircle2 className={cn("size-4", completed && "fill-primary/20")} />
        )}
        {completed ? "Completed" : "Mark as complete"}
      </button>
    </div>
  );
}
