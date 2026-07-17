import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { getQuizForTaking } from "@/lib/assessment";
import { QuizPlayer } from "@/components/quiz/quiz-player";

type Params = Promise<{ quizId: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { quizId } = await params;
  const quiz = await getQuizForTaking(quizId);
  return quiz
    ? { title: quiz.title, description: quiz.description }
    : { title: "Quiz not found" };
}

export default async function QuizPage({ params }: { params: Params }) {
  const { quizId } = await params;
  const [quiz, session] = await Promise.all([getQuizForTaking(quizId), auth()]);
  if (!quiz) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/practice" className="hover:text-foreground">Practice</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{quiz.title}</span>
      </nav>
      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{quiz.title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{quiz.description}</p>
      <div className="mt-6">
        <QuizPlayer quiz={quiz} signedIn={Boolean(session?.user)} />
      </div>
    </div>
  );
}
