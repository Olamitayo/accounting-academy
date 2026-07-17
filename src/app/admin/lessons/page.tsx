import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  PUBLISHED: "bg-primary/10 text-primary",
  IN_REVIEW: "bg-accent/15 text-accent",
  DRAFT: "bg-muted text-muted-foreground",
  ARCHIVED: "bg-muted text-muted-foreground line-through",
};

export default async function AdminLessonsPage() {
  const lessons = await prisma.lesson.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    include: {
      module: { select: { title: true, subject: { select: { title: true } } } },
      _count: { select: { sections: true, revisions: true } },
    },
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Lessons</h1>
        <Link href="/admin/lessons/new" className={buttonClasses({ size: "sm" })}>
          <Plus className="size-4" />
          New lesson
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Lesson</th>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Sections</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {lessons.map((lesson) => (
              <tr key={lesson.id} className="hover:bg-muted/40">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/lessons/${lesson.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {lesson.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {lesson.module.subject.title} · {lesson.module.title}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      STATUS_STYLES[lesson.status]
                    )}
                  >
                    {lesson.status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {lesson._count.sections} · v{lesson.version}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {lesson.updatedAt.toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "short",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
