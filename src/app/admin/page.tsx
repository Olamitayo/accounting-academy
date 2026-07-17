import Link from "next/link";
import { Bot, ClipboardCheck, FileText, Users } from "lucide-react";
import { prisma } from "@/lib/db";

export default async function AdminOverviewPage() {
  const [
    userCount,
    published,
    inReview,
    drafts,
    attemptStats,
    conversationCount,
    recentUsers,
    recentAttempts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.lesson.count({ where: { status: "PUBLISHED" } }),
    prisma.lesson.count({ where: { status: "IN_REVIEW" } }),
    prisma.lesson.count({ where: { status: "DRAFT" } }),
    prisma.quizAttempt.aggregate({ _count: true, _avg: { scorePct: true } }),
    prisma.tutorConversation.count(),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.quizAttempt.findMany({
      where: { submittedAt: { not: null } },
      orderBy: { submittedAt: "desc" },
      take: 5,
      include: { user: { select: { name: true, email: true } }, quiz: { select: { title: true } } },
    }),
  ]);

  const stats = [
    { icon: Users, label: "Registered users", value: userCount },
    {
      icon: FileText,
      label: "Lessons (published / review / draft)",
      value: `${published} / ${inReview} / ${drafts}`,
    },
    {
      icon: ClipboardCheck,
      label: "Quiz attempts (avg score)",
      value: `${attemptStats._count} (${Math.round(attemptStats._avg.scorePct ?? 0)}%)`,
    },
    { icon: Bot, label: "AI tutor conversations", value: conversationCount },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <stat.icon className="size-5 text-primary" />
            <p className="mt-2 text-xl font-bold tracking-tight">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="font-semibold">Newest users</h2>
          <ul className="mt-3 space-y-2">
            {recentUsers.map((user) => (
              <li
                key={user.id}
                className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2.5 text-sm"
              >
                <span>{user.name ?? user.email}</span>
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs uppercase text-muted-foreground">
                  {user.role}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-semibold">Latest quiz attempts</h2>
          {recentAttempts.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No attempts yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {recentAttempts.map((attempt) => (
                <li
                  key={attempt.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-2.5 text-sm"
                >
                  <span className="min-w-0 truncate">
                    {attempt.user.name ?? attempt.user.email} · {attempt.quiz.title}
                  </span>
                  <span className="shrink-0 font-semibold">{attempt.scorePct}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-10 text-sm text-muted-foreground">
        Manage content in{" "}
        <Link href="/admin/lessons" className="text-primary hover:underline">
          Lessons
        </Link>
        . Publishing a lesson snapshots a revision and rebuilds the search and
        AI-tutor indexes automatically.
      </p>
    </>
  );
}
