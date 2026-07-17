"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";

type Card = { id: string; front: string; back: string };

export function FlashcardDeck({ cards: initial }: { cards: Card[] }) {
  const [cards, setCards] = useState(initial);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[index];

  function go(delta: number) {
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  }

  function shuffle() {
    setFlipped(false);
    setIndex(0);
    setCards((prev) => [...prev].sort(() => Math.random() - 0.5));
  }

  return (
    <div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <button
          type="button"
          onClick={shuffle}
          className="inline-flex items-center gap-1.5 hover:text-foreground"
        >
          <Shuffle className="size-4" />
          Shuffle
        </button>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? "Show question" : "Show answer"}
        className="mt-4 flex min-h-64 w-full items-center justify-center rounded-2xl border border-border bg-card p-8 text-center transition-colors hover:border-primary/50"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {flipped ? "Answer" : "Question — tap to flip"}
          </p>
          <p className={`mt-3 ${flipped ? "text-base" : "text-lg font-semibold"}`}>
            {flipped ? card.back : card.front}
          </p>
        </div>
      </button>

      <div className="mt-5 flex items-center justify-between">
        <Button variant="outline" onClick={() => go(-1)} disabled={cards.length < 2}>
          <ArrowLeft className="size-4" />
          Previous
        </Button>
        <Button onClick={() => go(1)} disabled={cards.length < 2}>
          Next
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
