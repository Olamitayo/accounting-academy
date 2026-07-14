import Link from "next/link";
import {
  BookMarked,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  Quote,
  Search,
  WifiOff,
} from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { buttonClasses } from "@/components/ui/button";
import { EXAM_TRACKS, LEARNING_PATH, LESSON_TEMPLATE } from "@/lib/curriculum";

const FEATURES = [
  {
    icon: Bot,
    title: "AI Tutor that cites its sources",
    body: "Ask anything from double entry to IFRS 16. Answers come only from our verified knowledge base — with the textbook, author, chapter or standard cited under every reply.",
  },
  {
    icon: Search,
    title: "Search built for accounting",
    body: 'Type "IAS 16", "FIFO" or "trial balance" and instantly get lessons, definitions, worked examples, quiz questions and references.',
  },
  {
    icon: ClipboardCheck,
    title: "Practice & mock exams",
    body: "Past-question-style MCQs, theory and practical questions with step-by-step solutions, hints before answers, and instant marking.",
  },
  {
    icon: BookMarked,
    title: "Flashcards & glossary",
    body: "Every technical term defined in plain language with a Nigerian example, plus flashcards generated from each lesson.",
  },
  {
    icon: LayoutDashboard,
    title: "Progress you can see",
    body: "Track completed lessons, review your quiz mistakes, keep bookmarks, earn achievements and continue exactly where you stopped.",
  },
  {
    icon: WifiOff,
    title: "Made for Nigerian internet",
    body: "Fast, lightweight pages that work on any phone — and saved lessons you can read offline when data runs out.",
  },
];

const AUDIENCES = [
  {
    title: "Secondary school",
    body: "WAEC & NECO Financial Accounting, from your first T-account to exam day.",
  },
  {
    title: "Polytechnic & university",
    body: "ND, HND and B.Sc. coursework — financial, cost, management and public sector accounting.",
  },
  {
    title: "Professional exams",
    body: "ICAN, ANAN, ATSWA and ACCA syllabi mapped topic by topic, with examiner-style questions.",
  },
  {
    title: "Business owners",
    body: "Bookkeeping, tax and the numbers behind your business — no jargon, real Naira examples.",
  },
];

const LEVEL_STYLES: Record<string, string> = {
  Foundation: "bg-primary/10 text-primary",
  Intermediate: "bg-accent/15 text-accent",
  Advanced: "bg-primary/10 text-primary",
  Professional: "bg-accent/15 text-accent",
};

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <p className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <GraduationCap className="size-3.5 text-primary" />
            From SS1 to chartered accountant — one platform
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Accounting, explained the way a{" "}
            <span className="text-primary">great lecturer</span> would
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Every topic taught in the simplest possible language — with the
            definition, the history, the why, worked examples in Naira, exam
            tips and the mistakes that cost marks. Nigerian curriculum,
            international standards.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/courses" className={buttonClasses({ size: "lg" })}>
              Start learning free
            </Link>
            <Link
              href="/tutor"
              className={buttonClasses({ variant: "outline", size: "lg" })}
            >
              Ask the AI Tutor
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {EXAM_TRACKS.map((track) => (
              <li
                key={track}
                className="rounded-full bg-muted px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
              >
                {track}
              </li>
            ))}
          </ul>
        </section>

        {/* Credibility strip */}
        <section className="border-y border-border bg-muted/40">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-center sm:px-6">
            <Quote className="size-5 text-primary" />
            <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">
              Every lesson is referenced to its sources — Nigerian university
              textbooks, ICAN and ANAN study packs, IFRS, IAS and ISA
              standards, CAMA 2020 and FIRS guidance. If we teach it, we can
              cite it.
            </p>
          </div>
        </section>

        {/* Learning path */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              One clear path, beginner to professional
            </h2>
            <p className="mt-3 text-muted-foreground">
              Sixteen stages that take you from “what is accounting?” to
              consolidated financial statements — in order, no gaps.
            </p>
          </div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEARNING_PATH.map((stage, i) => (
              <li key={stage.slug}>
                <Link
                  href={`/courses/${stage.slug}`}
                  className="flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-7 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold text-muted-foreground">
                      {i + 1}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${LEVEL_STYLES[stage.level]}`}
                    >
                      {stage.level}
                    </span>
                  </div>
                  <h3 className="mt-3 font-semibold leading-snug">{stage.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{stage.blurb}</p>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {/* Lesson template */}
        <section className="border-y border-border bg-muted/40">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Every lesson, built the same rigorous way
              </h2>
              <p className="mt-3 text-muted-foreground">
                We don’t just define a concept and move on. Each topic follows a
                fourteen-part teaching template — the same structure an
                experienced lecturer and a practising accountant would use to
                make sure nothing is left unexplained.
              </p>
              <Link
                href="/about"
                className={buttonClasses({ variant: "outline", className: "mt-6" })}
              >
                See how lessons are made
              </Link>
            </div>
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {LESSON_TEMPLATE.map((part) => (
                <li key={part} className="flex items-center gap-2.5 text-sm">
                  <CheckCircle2 className="size-4 shrink-0 text-primary" />
                  {part}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to pass — and to understand
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-border bg-card p-6"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{feature.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Audience */}
        <section className="border-t border-border bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
              Built for every stage of the journey
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {AUDIENCES.map((audience) => (
                <div
                  key={audience.title}
                  className="rounded-xl border border-border bg-card p-6"
                >
                  <h3 className="font-semibold">{audience.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{audience.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your first lesson is waiting
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Join thousands of Nigerian students learning accounting the clear
            way. Free to start — no card required.
          </p>
          <Link href="/courses" className={buttonClasses({ size: "lg", className: "mt-8" })}>
            Explore the curriculum
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
