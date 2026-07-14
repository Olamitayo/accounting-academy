import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Brain,
  Briefcase,
  Calculator,
  CheckCircle2,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Landmark,
  Lightbulb,
  ListChecks,
  MapPin,
  MessageSquare,
  PencilLine,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { LessonSection } from "@/generated/prisma/client";
import { Markdown } from "@/components/lesson/markdown";
import { cn } from "@/lib/utils";

type SectionStyle = {
  icon: LucideIcon;
  label: string;
  /** visual treatment: plain prose, tinted callout, or bordered card */
  container?: string;
  iconClass?: string;
};

const SECTION_STYLES: Record<LessonSection["kind"], SectionStyle> = {
  DEFINITION: {
    icon: BookMarked,
    label: "Definition",
    container: "rounded-xl border border-primary/30 bg-primary/5 p-5 sm:p-6",
    iconClass: "text-primary",
  },
  WHY_IT_EXISTS: { icon: HelpCircle, label: "Why it exists" },
  HISTORY: { icon: Landmark, label: "History" },
  THEORY: { icon: Brain, label: "Theory" },
  SCHOOL_OF_THOUGHT: { icon: Users, label: "Schools of thought" },
  EXPLANATION: { icon: BookOpen, label: "Explanation" },
  ILLUSTRATION: { icon: ImageIcon, label: "Illustration" },
  WORKED_EXAMPLE: {
    icon: Calculator,
    label: "Worked example",
    container: "rounded-xl border border-border bg-card p-5 sm:p-6",
  },
  NIGERIAN_EXAMPLE: {
    icon: MapPin,
    label: "Nigerian example",
    container: "rounded-xl border border-primary/30 bg-primary/5 p-5 sm:p-6",
    iconClass: "text-primary",
  },
  GLOBAL_EXAMPLE: { icon: Globe, label: "Global example" },
  EXAM_TIP: {
    icon: Lightbulb,
    label: "Examination tips",
    container: "rounded-xl border border-accent/40 bg-accent/10 p-5 sm:p-6",
    iconClass: "text-accent",
  },
  COMMON_MISTAKE: {
    icon: AlertTriangle,
    label: "Common mistakes",
    container:
      "rounded-xl border border-red-500/30 bg-red-500/5 p-5 sm:p-6",
    iconClass: "text-red-600 dark:text-red-400",
  },
  INTERVIEW_QUESTION: { icon: MessageSquare, label: "Interview questions" },
  BUSINESS_SCENARIO: { icon: Briefcase, label: "Business scenario" },
  PRACTICE: {
    icon: PencilLine,
    label: "Practice questions",
    container: "rounded-xl border border-border bg-card p-5 sm:p-6",
  },
  SOLUTION: {
    icon: CheckCircle2,
    label: "Solutions",
    iconClass: "text-primary",
  },
  KEY_POINTS: {
    icon: ListChecks,
    label: "Key points",
    container: "rounded-xl border border-border bg-muted/50 p-5 sm:p-6",
  },
};

function SectionHeading({
  style,
  heading,
}: {
  style: SectionStyle;
  heading: string | null;
}) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <style.icon className={cn("size-5 shrink-0", style.iconClass ?? "text-muted-foreground")} />
      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
        {heading ?? style.label}
      </h2>
    </div>
  );
}

export function SectionRenderer({ section }: { section: LessonSection }) {
  const style = SECTION_STYLES[section.kind];

  // Solutions are collapsed by default so students attempt questions first.
  if (section.kind === "SOLUTION") {
    return (
      <details className="group rounded-xl border border-border bg-card p-5 sm:p-6">
        <summary className="flex cursor-pointer list-none items-center gap-2.5 font-semibold [&::-webkit-details-marker]:hidden">
          <style.icon className={cn("size-5", style.iconClass)} />
          <span className="text-lg tracking-tight sm:text-xl">
            {section.heading ?? style.label}
          </span>
          <span className="ml-auto text-xs font-normal text-muted-foreground group-open:hidden">
            Attempt the questions first — tap to reveal
          </span>
        </summary>
        <div className="mt-4">
          <Markdown>{section.body}</Markdown>
        </div>
      </details>
    );
  }

  return (
    <section className={style.container}>
      <SectionHeading style={style} heading={section.heading} />
      <Markdown>{section.body}</Markdown>
    </section>
  );
}
