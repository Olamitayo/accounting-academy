import Link from "next/link";
import type { Metadata } from "next";
import {
  Award,
  BookMarked,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Clock,
  Footprints,
  GraduationCap,
  LogOut,
  PencilLine,
  Play,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { requireUser } from "@/lib/session";
import { signOutAction } from "@/lib/auth-actions";
import { getRecentAttempts } from "@/lib/assessment";
import { getDashboardData } from "@/lib/dashboard";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const ACHIEVEMENT_ICONS: Record<string, LucideIcon> = {
  footprints: Footprints,
  "graduation-cap": GraduationCap,
  "pencil-line": PencilLine,
  target: Target,
  "book-marked": BookMarked,
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const firstName = user.name?.split(" ")[0] ?? "Scholar";
  const [attempts, data] = await Promise.all([
    getRecentAttempts(user.id),
    getDashboardData(user.id),
  ]);
  const { stats } = data;

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome, {firstName} 👋
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Signed in as {user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            {(user.role === "EDITOR" || user.role === "ADMIN") && (
              <Link href="/admin" className={buttonClasses({ size: "sm" })}>
                Admin panel
              </Link>
            )}
            <form action={signOutAction}>
              <button type="submit" className={buttonClasses({ variant: "outline", size: "sm" })}>
                <LogOut className="size-4" />
                Sign out
              </button>
            </form>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              icon: BookOpen,
              label: "Lessons completed",
              value: `${stats.completedLessons} / ${stats.totalLessons}`,
            },
            { icon: ClipboardCheck, label: "Quizzes taken", value: `${stats.quizAttempts}` },
            {
              icon: Trophy,
              label: "Best quiz score",
              value: stats.bestScore != null ? `${stats.bestScore}%` : "—",
            },
            {
              icon: Award,
              label: "Achievements",
              value: `${stats.achievementsEarned} / ${stats.achievementsTotal}`,
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
              <stat.icon className="size-5 text-primary" />
              <p className="mt-2 text-2xl font-bold tracking-tight">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          {/* Continue learning */}
          <section>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Play className="size-5 text-primary" />
              Continue learning
            </h2>
            {data.continueLearning.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Open any lesson and it will appear here so you can pick up where
                you stopped.{" "}
                <Link href="/courses" className="font-medium text-primary hover:underline">
                  Browse courses
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {data.continueLearning.map(({ lesson }) => (
                  <li key={lesson.slug}>
                    <Link
                      href={`/courses/${lesson.module.slug}/${lesson.slug}`}
                      className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                        {lesson.module.title}
                      </p>
                      <p className="mt-1 font-medium">{lesson.title}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3.5" />
                        about {lesson.estMinutes} min
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recent quiz results */}
          <section>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <ClipboardCheck className="size-5 text-primary" />
              Recent quiz results
            </h2>
            {attempts.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Take a quiz and your scores will show up here.{" "}
                <Link href="/practice" className="font-medium text-primary hover:underline">
                  Try one now
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {attempts.map((attempt) => {
                  const passed = (attempt.scorePct ?? 0) >= attempt.quiz.passMarkPct;
                  return (
                    <li key={attempt.id}>
                      <Link
                        href={`/practice/${attempt.quiz.id}`}
                        className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{attempt.quiz.title}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {attempt.submittedAt?.toLocaleDateString("en-NG", {
                              day: "numeric",
                              month: "short",
                            })}{" "}
                            · retake to improve
                          </span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-3 py-1 text-sm font-bold",
                            passed
                              ? "bg-primary/10 text-primary"
                              : "bg-red-500/10 text-red-600 dark:text-red-400"
                          )}
                        >
                          {attempt.scorePct}%
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Bookmarks */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Bookmark className="size-5 text-primary" />
            Bookmarked lessons
          </h2>
          {data.bookmarks.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Tap the bookmark button on any lesson to save it here for quick revision.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.bookmarks.map(({ lesson }) => (
                <Link
                  key={lesson.slug}
                  href={`/courses/${lesson.module.slug}/${lesson.slug}`}
                  className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
                >
                  <p className="text-xs text-muted-foreground">{lesson.module.title}</p>
                  <p className="mt-1 font-medium leading-snug">{lesson.title}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Achievements */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Award className="size-5 text-primary" />
            Achievements
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {data.achievements.map((achievement) => {
              const Icon = ACHIEVEMENT_ICONS[achievement.iconKey] ?? Award;
              const earned = achievement.earnedAt != null;
              return (
                <div
                  key={achievement.slug}
                  title={achievement.description}
                  className={cn(
                    "rounded-xl border p-4 text-center",
                    earned
                      ? "border-accent/50 bg-accent/10"
                      : "border-border bg-card opacity-50"
                  )}
                >
                  <Icon
                    className={cn(
                      "mx-auto size-7",
                      earned ? "text-accent" : "text-muted-foreground"
                    )}
                  />
                  <p className="mt-2 text-sm font-semibold leading-tight">{achievement.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {earned
                      ? `Earned ${achievement.earnedAt!.toLocaleDateString("en-NG", { day: "numeric", month: "short" })}`
                      : achievement.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
