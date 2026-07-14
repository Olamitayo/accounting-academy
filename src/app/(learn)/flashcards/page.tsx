import Link from "next/link";
import type { Metadata } from "next";
import { GalleryVerticalEnd } from "lucide-react";
import { listFlashcardDecks } from "@/lib/assessment";

export const metadata: Metadata = {
  title: "Flashcards",
  description: "Flip-card decks for quick revision, one deck per lesson.",
};

export default async function FlashcardsPage() {
  const decks = await listFlashcardDecks();

  return (
    <>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Flashcards</h1>
        <p className="mt-2 text-muted-foreground">
          Quick-fire revision — definitions, formulas and mnemonics from each lesson.
        </p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {decks.map((deck) => (
          <Link
            key={deck.slug}
            href={`/flashcards/${deck.slug}`}
            className="flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <GalleryVerticalEnd className="size-5 text-primary" />
            <h2 className="mt-3 font-semibold leading-snug">{deck.title}</h2>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{deck.module.title}</p>
            <p className="mt-3 text-xs text-muted-foreground">{deck._count.flashcards} cards</p>
          </Link>
        ))}
      </div>
    </>
  );
}
