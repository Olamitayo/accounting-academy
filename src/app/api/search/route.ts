import { NextRequest, NextResponse } from "next/server";
import { CONTENT_INDEX, searchClient, type SearchDoc } from "@/lib/search";
import { HIGHLIGHT_CLOSE, HIGHLIGHT_OPEN } from "@/lib/search-highlight";

/**
 * Search proxy: the browser never talks to Meilisearch directly (the API
 * key stays server-side). Highlights use the shared control-character
 * markers, which the client converts to <mark> elements.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q) return NextResponse.json({ hits: [] });

  try {
    const index = searchClient().index<SearchDoc>(CONTENT_INDEX);
    const result = await index.search(q, {
      limit: 12,
      attributesToHighlight: ["title", "body"],
      highlightPreTag: HIGHLIGHT_OPEN,
      highlightPostTag: HIGHLIGHT_CLOSE,
      attributesToCrop: ["body"],
      cropLength: 28,
    });

    const hits = result.hits.map((hit) => ({
      id: hit.id,
      type: hit.type,
      url: hit.url,
      subtitle: hit.subtitle,
      title: hit._formatted?.title ?? hit.title,
      snippet: hit._formatted?.body ?? "",
    }));
    return NextResponse.json({ hits });
  } catch (err) {
    console.error("[search]", err);
    return NextResponse.json(
      { hits: [], error: "Search is temporarily unavailable." },
      { status: 503 }
    );
  }
}
