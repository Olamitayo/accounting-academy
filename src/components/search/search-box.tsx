"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, BookText, Loader2, Scale, Search } from "lucide-react";
import { HIGHLIGHT_CLOSE, HIGHLIGHT_OPEN } from "@/lib/search-highlight";
import { Input } from "@/components/ui/input";

type Hit = {
  id: string;
  type: "lesson" | "glossary" | "standard";
  url: string;
  subtitle: string;
  title: string;
  snippet: string;
};

const TYPE_META = {
  lesson: { label: "Lesson", icon: BookOpen },
  glossary: { label: "Glossary", icon: BookText },
  standard: { label: "Standard", icon: Scale },
} as const;

const SUGGESTIONS = [
  "Double entry",
  "Trial balance",
  "IAS 1",
  "Drawings",
  "Pacioli",
  "CAMA",
  "Capital",
];

/** Convert marker-delimited text into React nodes with <mark> highlights. */
function Highlighted({ text }: { text: string }) {
  const parts = text.split(HIGHLIGHT_OPEN);
  return (
    <>
      {parts.map((part, i) => {
        if (i === 0) return part;
        const [marked, rest] = part.split(HIGHLIGHT_CLOSE);
        return (
          <span key={i}>
            <mark className="rounded-sm bg-accent/25 px-0.5 text-inherit">{marked}</mark>
            {rest}
          </span>
        );
      })}
    </>
  );
}

export function SearchBox({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const runSearch = useCallback(async (q: string) => {
    abortRef.current?.abort();
    if (!q.trim()) {
      setHits([]);
      setSearched(false);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
        signal: controller.signal,
      });
      const data = await res.json();
      setHits(data.hits ?? []);
      setError(res.ok ? null : (data.error ?? "Search failed."));
      setSearched(true);
      setLoading(false);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("Search failed — check your connection.");
        setLoading(false);
      }
    }
  }, []);

  // Debounced search + shareable URL (?q=) kept in sync.
  useEffect(() => {
    const t = setTimeout(() => {
      runSearch(query);
      const url = query.trim()
        ? `/search?q=${encodeURIComponent(query)}`
        : "/search";
      window.history.replaceState(null, "", url);
    }, 250);
    return () => clearTimeout(t);
  }, [query, runSearch]);

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Try "IAS 1", "trial balance", "double entry"…'
          autoFocus
          aria-label="Search lessons, glossary and standards"
          className="h-12 pl-10 pr-10 text-base"
        />
        {loading && (
          <Loader2 className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {!searched && !query.trim() && (
        <div className="mt-6">
          <p className="text-sm text-muted-foreground">Popular searches</p>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setQuery(s)}
                  className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {searched && !error && hits.length === 0 && !loading && (
        <p className="mt-6 text-sm text-muted-foreground">
          No results for “{query}”. Try a broader term — or ask the AI Tutor
          once it launches.
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {hits.map((hit) => {
          const meta = TYPE_META[hit.type];
          return (
            <li key={hit.id}>
              <Link
                href={hit.url}
                className="group block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50 sm:p-5"
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-medium">
                    <meta.icon className="size-3.5" />
                    {meta.label}
                  </span>
                  <span>{hit.subtitle}</span>
                </div>
                <h2 className="mt-2 font-semibold group-hover:text-primary">
                  <Highlighted text={hit.title} />
                </h2>
                {hit.snippet && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    <Highlighted text={hit.snippet} />
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
