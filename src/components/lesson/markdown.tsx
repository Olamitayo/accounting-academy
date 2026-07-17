import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/**
 * Renders lesson-section Markdown (GFM tables power journals, T-accounts
 * and comparison tables). Tables scroll horizontally on small screens.
 */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        "prose prose-sm sm:prose-base dark:prose-invert max-w-none",
        "prose-headings:tracking-tight prose-a:text-primary",
        "prose-table:block prose-table:overflow-x-auto prose-table:whitespace-nowrap sm:prose-table:whitespace-normal",
        "prose-th:bg-muted prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2",
        "prose-blockquote:border-primary prose-blockquote:not-italic",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
