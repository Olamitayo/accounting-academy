import { prisma } from "@/lib/db";
import { createLesson } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default async function NewLessonPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const modules = await prisma.module.findMany({
    orderBy: [{ subject: { order: "asc" } }, { order: "asc" }],
    include: { subject: { select: { title: true } } },
  });

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold tracking-tight">New lesson</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Creates a draft with one starter section — build out the full teaching
        template in the editor.
      </p>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          Please fill in every field (summary needs at least 10 characters).
        </p>
      )}
      <form action={createLesson} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="moduleId">Module</Label>
          <select
            id="moduleId"
            name="moduleId"
            required
            className="h-11 w-full rounded-lg border border-border bg-card px-3 text-sm"
          >
            {modules.map((mod) => (
              <option key={mod.id} value={mod.id}>
                {mod.subject.title} — {mod.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" required minLength={3} placeholder="e.g. The Trial Balance" />
        </div>
        <div>
          <Label htmlFor="summary">Summary (1–2 sentences)</Label>
          <textarea
            id="summary"
            name="summary"
            required
            minLength={10}
            rows={3}
            className="w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm"
            placeholder="What will the student be able to do after this lesson?"
          />
        </div>
        <Button type="submit">Create draft</Button>
      </form>
    </div>
  );
}
