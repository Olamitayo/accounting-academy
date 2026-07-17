# Developer Handoff — Continuing this project in VS Code (or any editor)

Project: **Accounting Scholar Nigeria** · `~/Desktop/accounting-scholar`
Status: **increments 1–9 of 10 complete** (see the roadmap table in
[ARCHITECTURE.md](ARCHITECTURE.md#6-build-roadmap-incremental)).

---

## 1. Booting the stack on this machine

This Mac has no system Node, Postgres, Docker or Homebrew — everything was
installed locally, no admin rights needed:

| Tool | Where | Start command |
|---|---|---|
| Node 22 + npm | `~/.local/node/bin` (already on PATH via `~/.zshrc`) | — |
| PostgreSQL 18 | binaries in `node_modules/@embedded-postgres`, data in `.pgdata/` | `npm run db:start` (port 5502) |
| Meilisearch 1.49 | binary at `~/.local/bin/meilisearch`, data in `.meilidata/` | `npm run search:start` (port 7700) |

Full cold-start sequence:

```bash
cd ~/Desktop/accounting-scholar
npm run db:start        # local Postgres
npm run search:start    # local Meilisearch
npm run dev             # http://localhost:3000
```

After changing content or reseeding: `npm run search:index` (rebuilds both the
search index AND the AI-tutor chunk index).

**Dev/test account:** `adaeze.test@example.com` / `newscholarpass456` — role
**ADMIN** (can access `/admin`). Promote others:
`npx tsx scripts/make-admin.ts <email> [ROLE]`. Role changes take effect at
next sign-in (JWT sessions).

## 2. Quality gates — run these before considering any change done

```bash
npx tsc --noEmit        # typecheck
npm run lint            # eslint
npm run build           # production build (homepage must stay Static ○)

# Feature smoke tests (dev server must be running):
npx tsx scripts/verify-tutor.ts        # AI tutor retrieval + refusal + gates
npx tsx scripts/verify-assessment.ts   # quiz grading + answer-leak check
npx tsx scripts/verify-dashboard.ts    # progress/bookmarks/achievements
npx tsx scripts/verify-study.ts        # study mode schemas + gates
```

## 3. Map of the codebase (what lives where)

| Area | Key files |
|---|---|
| DB schema (all 30+ models) | `prisma/schema.prisma` · connection URL lives in `prisma.config.ts` (Prisma 7!) |
| Seed content (lessons, questions, glossary) | `prisma/seed-content.ts`, `prisma/seed-assessment.ts`, loader `prisma/seed.ts` → `npm run db:seed` |
| Auth (Auth.js v5, credentials + dormant Google/Apple) | `src/lib/auth.ts`, `src/lib/auth-actions.ts`, pages in `src/app/(auth)/` |
| Curriculum pages | `src/app/(learn)/courses/…`, renderer `src/components/lesson/section-renderer.tsx` |
| Search | `src/lib/search.ts`, `/api/search`, indexer `scripts/reindex.ts` |
| AI tutor (RAG, strict citations) | `src/lib/rag/{indexing,tutor}.ts`, `/api/tutor`, UI `src/components/tutor/chat.tsx` |
| Assessment (quizzes, mock exam, flashcards) | `src/lib/assessment.ts`, `/api/quiz/submit`, `src/components/quiz/` |
| Student dashboard (progress, bookmarks, achievements) | `src/lib/{dashboard,achievements,progress-actions}.ts`, `src/app/(student)/dashboard/` |
| Admin panel (CMS, workflow, users, analytics) | `src/app/admin/`, actions in `src/lib/admin-actions.ts` |
| AI study mode (summaries, generated practice) | `src/lib/study.ts`, `/api/study`, `src/components/study/study-mode.tsx` |

## 4. What's LEFT — increment 10, in suggested priority order

1. **Add the missing keys to `.env`** (unblocks features that are fully built):
   - `ANTHROPIC_API_KEY` → AI tutor + Study Mode go live instantly
     (model override: `TUTOR_MODEL`, defaults to `claude-opus-4-8`).
   - `AUTH_GOOGLE_ID`/`SECRET`, `AUTH_APPLE_ID`/`SECRET` → OAuth buttons
     appear automatically on sign-in/up pages.
   - Real email provider in `src/lib/mailer.ts` (currently logs to console) —
     Resend is the least code.
2. **Production deployment**
   - Postgres with **pgvector** (Railway/Neon) → run migrations, then
     re-enable the commented `embedding` column in `schema.prisma`
     (`KnowledgeChunk`) and do increment **5b**: embed chunks
     (`text-embedding-3-small`, 1536 dims) and switch
     `src/lib/rag/tutor.ts#retrieveChunks` to vector (or hybrid) retrieval.
     Keyword threshold notes are in that file (0.40, calibrated).
   - Meilisearch on Railway; Vercel for the app; set all env vars there.
   - CI: GitHub Actions running the quality gates above. Repo is already a
     git repo (initialized by create-next-app) but nothing has been committed
     beyond the scaffold — commit the work first!
3. **PWA / offline** — manifest + service worker (e.g. `@serwist/next`),
   cache saved lessons for offline reading.
4. **SEO** — `sitemap.ts`, `robots.ts`, per-lesson OpenGraph metadata,
   JSON-LD for lessons.
5. **Media uploads** (needs Cloudinary keys) — admin upload UI writing
   `MediaAsset` rows; render images/diagrams in `section-renderer.tsx`.
6. **Quiz CMS** — admin CRUD for questions/quizzes (schema + grading already
   exist; it's UI + actions modeled on the lesson CMS).
7. **Nice-to-haves**: streaming tutor responses, rate-limiting on the AI
   routes, tutor conversation list (multiple chats), lesson `lastSection`
   scroll-resume, certificates (schema exists).
8. **Content**: only 6 of 16 modules have lessons. The pipeline is proven —
   author via `/admin` (publish handles snapshots + reindexing) or add to
   `prisma/seed-content.ts`.

## 5. Gotchas that will bite you if you don't know them

- **Prisma 7**: datasource URL is in `prisma.config.ts`, NOT schema.prisma;
  `PrismaClient` needs the `@prisma/adapter-pg` driver adapter (see
  `src/lib/db.ts`); client generates into `src/generated/prisma/`.
- **Server actions are public endpoints.** Never accept a `userId` param —
  always derive from `auth()`, and re-check roles inside every admin action
  (see `src/lib/admin-actions.ts` for the pattern).
- **Reseeding (`npm run db:seed`)** wipes quiz attempts (they cascade from
  quiz rows) and **deletes any lesson created through the admin panel** —
  e.g. "The Journal: Book of Original Entry" exists only in the DB. If you
  want admin-authored lessons to survive reseeds, port them into
  `seed-content.ts`. Achievements are upserted and survive.
- **Search highlights** travel as control chars (``/``, defined
  in `src/lib/search-highlight.ts`) rendered as `<mark>` — never switch to
  HTML tags + `dangerouslySetInnerHTML`.
- **Quiz payloads** to the browser must never include `isCorrect` /
  `solution` / `explanation` — grading is server-side only
  (`getQuizForTaking` vs `gradeQuiz` in `src/lib/assessment.ts`).
- **Next 16**: read `node_modules/next/dist/docs/` when unsure (see
  `AGENTS.md`); `params`/`searchParams` are Promises; route files may only
  export HTTP handlers.
- **Anthropic API** (when touching AI code): model `claude-opus-4-8`,
  adaptive thinking, NO `temperature`/`top_p` (they 400), structured output
  via `output_config.format`. Current patterns are in `src/lib/rag/tutor.ts`
  and `src/lib/study.ts` — copy them.
- macOS sometimes drops `" 2"`-suffixed duplicate files into `.next/`,
  breaking `tsc` with duplicate-identifier errors. Fix:
  `find .next -name "* 2*" -exec rm -rf {} +` (or just delete `.next/`).

## 6. Working with AI assistants in VS Code

`CLAUDE.md` / `AGENTS.md` at the repo root are picked up by Claude Code and
most AI coding tools. This handoff, the roadmap in `ARCHITECTURE.md`, and the
`scripts/verify-*.ts` smoke tests give an assistant everything it needs to
continue safely — point it at section 4 above and ask it to keep the
quality-gate discipline (typecheck, lint, build, smoke tests, then verify in
the browser).
