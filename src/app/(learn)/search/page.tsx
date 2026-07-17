import type { Metadata } from "next";
import { SearchBox } from "@/components/search/search-box";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search every lesson, glossary term and accounting standard on Accounting Scholar Nigeria.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Search</h1>
      <p className="mt-2 text-muted-foreground">
        Lessons, definitions, standards and examples — typo-tolerant, instant.
      </p>
      <div className="mt-6">
        <SearchBox initialQuery={q ?? ""} />
      </div>
    </div>
  );
}
