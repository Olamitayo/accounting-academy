import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getFlashcards } from "@/lib/assessment";
import { FlashcardDeck } from "@/components/quiz/flashcard-deck";

type Params = Promise<{ lessonSlug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { lessonSlug } = await params;
  const deck = await getFlashcards(lessonSlug);
  return deck
    ? { title: `${deck.title} — Flashcards` }
    : { title: "Deck not found" };
}

export default async function FlashcardDeckPage({ params }: { params: Params }) {
  const { lessonSlug } = await params;
  const deck = await getFlashcards(lessonSlug);
  if (!deck || deck.flashcards.length === 0) notFound();

  return (
    <div className="mx-auto max-w-xl">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/flashcards" className="hover:text-foreground">Flashcards</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{deck.title}</span>
      </nav>
      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{deck.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Studied the cards?{" "}
        <Link href={`/courses/${deck.module.slug}/${deck.slug}`} className="text-primary hover:underline">
          Reread the lesson
        </Link>
        .
      </p>
      <div className="mt-6">
        <FlashcardDeck cards={deck.flashcards} />
      </div>
    </div>
  );
}
