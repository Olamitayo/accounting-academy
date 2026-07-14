import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronRight, Eye, History, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { SectionKind } from "@/generated/prisma/enums";
import {
  addSection,
  deleteSection,
  moveSection,
  publishLesson,
  setLessonStatus,
  updateLessonMeta,
  updateSection,
} from "@/lib/admin-actions";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SECTION_KINDS = Object.values(SectionKind);

const STATUS_STYLES: Record<string, string> = {
  PUBLISHED: "bg-primary/10 text-primary",
  IN_REVIEW: "bg-accent/15 text-accent",
  DRAFT: "bg-muted text-muted-foreground",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export default async function LessonEditorPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const user = await requireRole("EDITOR", "/admin");
  const { lessonId } = await params;
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: { include: { subject: true } },
      sections: { orderBy: { order: "asc" } },
      revisions: {
        orderBy: { version: "desc" },
        take: 5,
        include: { author: { select: { name: true, email: true } } },
      },
    },
  });
  if (!lesson) notFound();
  const isAdmin = user.role === "ADMIN";

  return (
    <div className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/admin/lessons" className="hover:text-foreground">Lessons</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{lesson.title}</span>
      </nav>

      {/* Status + workflow */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            STATUS_STYLES[lesson.status]
          )}
        >
          {lesson.status.replace("_", " ")} · v{lesson.version}
        </span>
        {lesson.status === "DRAFT" && (
          <form action={setLessonStatus.bind(null, lesson.id, "IN_REVIEW")}>
            <Button size="sm" variant="outline">Submit for review</Button>
          </form>
        )}
        {lesson.status === "IN_REVIEW" && (
          <form action={setLessonStatus.bind(null, lesson.id, "DRAFT")}>
            <Button size="sm" variant="outline">Back to draft</Button>
          </form>
        )}
        {isAdmin && (lesson.status === "IN_REVIEW" || lesson.status === "PUBLISHED") && (
          <form action={publishLesson.bind(null, lesson.id)}>
            <Button size="sm">
              {lesson.status === "PUBLISHED" ? "Republish (snapshot + reindex)" : "Publish"}
            </Button>
          </form>
        )}
        {lesson.status === "PUBLISHED" && (
          <Link
            href={`/courses/${lesson.module.slug}/${lesson.slug}`}
            className={buttonClasses({ variant: "ghost", size: "sm" })}
          >
            <Eye className="size-4" />
            View live
          </Link>
        )}
      </div>
      {lesson.status === "PUBLISHED" && (
        <p className="mt-2 text-xs text-muted-foreground">
          This lesson is live — section edits appear on the site immediately.
          Republish to snapshot a new revision and refresh search/tutor indexes.
        </p>
      )}

      {/* Metadata */}
      <form action={updateLessonMeta.bind(null, lesson.id)} className="mt-8 space-y-4 rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold">Lesson details</h2>
        <p className="text-xs text-muted-foreground">
          {lesson.module.subject.title} · {lesson.module.title} · slug: {lesson.slug}
        </p>
        <div>
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" defaultValue={lesson.title} required minLength={3} />
        </div>
        <div>
          <Label htmlFor="summary">Summary</Label>
          <textarea
            id="summary"
            name="summary"
            defaultValue={lesson.summary}
            required
            minLength={10}
            rows={2}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="max-w-40">
          <Label htmlFor="estMinutes">Est. minutes</Label>
          <Input id="estMinutes" name="estMinutes" type="number" min={1} max={180} defaultValue={lesson.estMinutes} />
        </div>
        <Button size="sm" type="submit">Save details</Button>
      </form>

      {/* Sections */}
      <h2 className="mt-10 font-semibold">Sections ({lesson.sections.length})</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Markdown supported — tables render as journals and T-accounts.
      </p>
      <ol className="mt-4 space-y-4">
        {lesson.sections.map((section, i) => (
          <li key={section.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground">#{i + 1}</span>
              <div className="flex items-center gap-1">
                <form action={moveSection.bind(null, section.id, "up")}>
                  <button
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
                    disabled={i === 0}
                    aria-label="Move up"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                </form>
                <form action={moveSection.bind(null, section.id, "down")}>
                  <button
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
                    disabled={i === lesson.sections.length - 1}
                    aria-label="Move down"
                  >
                    <ArrowDown className="size-4" />
                  </button>
                </form>
                <form action={deleteSection.bind(null, section.id)}>
                  <button
                    className="rounded-md p-1.5 text-red-500 hover:bg-red-500/10"
                    aria-label="Delete section"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </form>
              </div>
            </div>
            <form action={updateSection.bind(null, section.id)} className="mt-2 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  name="kind"
                  defaultValue={section.kind}
                  aria-label="Section type"
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
                >
                  {SECTION_KINDS.map((kind) => (
                    <option key={kind} value={kind}>
                      {kind.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
                <Input
                  name="heading"
                  defaultValue={section.heading ?? ""}
                  placeholder="Heading (optional)"
                  aria-label="Section heading"
                  className="h-10 bg-background"
                />
              </div>
              <textarea
                name="body"
                defaultValue={section.body}
                required
                rows={Math.min(14, Math.max(4, section.body.split("\n").length + 1))}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-xs leading-relaxed"
              />
              <Button size="sm" variant="outline" type="submit">Save section</Button>
            </form>
          </li>
        ))}
      </ol>

      {/* Add section */}
      <form action={addSection.bind(null, lesson.id)} className="mt-6 flex items-end gap-3 rounded-xl border border-dashed border-border p-4">
        <div className="flex-1">
          <Label htmlFor="new-kind">Add a section</Label>
          <select
            id="new-kind"
            name="kind"
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
          >
            {SECTION_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {kind.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <Button size="sm" type="submit">Add</Button>
      </form>

      {/* Revisions */}
      {lesson.revisions.length > 0 && (
        <section className="mt-10">
          <h2 className="flex items-center gap-2 font-semibold">
            <History className="size-4.5 text-muted-foreground" />
            Revision history
          </h2>
          <ul className="mt-3 space-y-2">
            {lesson.revisions.map((rev) => (
              <li
                key={rev.id}
                className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2.5 text-sm"
              >
                <span>
                  v{rev.version} · {rev.note ?? "snapshot"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {rev.createdAt.toLocaleString("en-NG", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
