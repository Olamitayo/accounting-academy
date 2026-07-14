/**
 * Highlight markers shared by the /api/search route and the search UI.
 * Control characters can't occur in lesson text, and because the client
 * splits on them to build <mark> elements (never innerHTML), highlighted
 * results are XSS-safe by construction.
 */
export const HIGHLIGHT_OPEN = "";
export const HIGHLIGHT_CLOSE = "";
