# Accounting Scholar Nigeria — System Architecture

**Mission:** The best online Accounting learning platform in Africa — Nigerian curriculum
(WAEC/NECO, Polytechnic, University, ICAN, ANAN, ATSWA) plus international standards
(IFRS, IAS, ISA, ACCA), taught in the simplest language possible while remaining
academically accurate.

---

## 1. High-level architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                          CLIENTS                                   │
│   Mobile browser (primary) · Desktop · Tablet · PWA (offline)      │
└──────────────────────────────┬─────────────────────────────────────┘
                               │ HTTPS
┌──────────────────────────────▼─────────────────────────────────────┐
│                    NEXT.JS 16 (App Router)                         │
│                                                                    │
│  Public site (SSG/ISR)        App (SSR/RSC)         Admin (SSR)    │
│  /, /courses, /lessons/…      /dashboard, /quiz     /admin/…       │
│                                                                    │
│  API Route Handlers (/api/…)                                       │
│   • /api/auth/*      Auth.js (email, Google, Apple)                │
│   • /api/search      proxy → Meilisearch                           │
│   • /api/tutor       RAG pipeline → Claude/OpenAI                  │
│   • /api/quiz        attempt grading                               │
│   • /api/admin/*     content CRUD (role-gated)                     │
└───────┬───────────────┬───────────────┬───────────────┬────────────┘
        │               │               │               │
┌───────▼──────┐ ┌──────▼───────┐ ┌─────▼───────┐ ┌─────▼──────────┐
│ PostgreSQL   │ │ Meilisearch  │ │ LLM API     │ │ Cloudinary /   │
│ + pgvector   │ │ (search      │ │ (AI tutor,  │ │ S3 (PDFs,      │
│ (Prisma 7)   │ │  index)      │ │  study mode)│ │ diagrams,      │
│ knowledge DB │ │              │ │             │ │ video)         │
└──────────────┘ └──────────────┘ └─────────────┘ └────────────────┘
```

**One database is the source of truth** (PostgreSQL via Prisma). Meilisearch and the
vector index are *derived* stores rebuilt from it — they can be dropped and re-indexed
at any time.

## 2. Core design decisions

| Decision | Choice | Why |
|---|---|---|
| Framework | Next.js App Router, single app | Lessons are content-heavy → RSC/ISR gives fast, cheap, SEO-friendly pages on Nigerian bandwidth. One deployable unit; NestJS deferred until a separate service is genuinely needed. |
| Content model | Structured **lesson sections** (definition, history, Nigerian example, exam tip, …) not free-form HTML | The pedagogical template ("every concept must explain…") is enforced by the schema, searchable per-part, and reusable by the AI tutor. |
| AI tutor | RAG only — retrieval from `KnowledgeChunk` (pgvector) with mandatory citations | The bot answers **only** from verified platform content; refuses when retrieval confidence is low ("I couldn't find sufficient information in the knowledge base."). |
| Search | Meilisearch (typo-tolerant, fast, cheap to self-host on Railway) | Instant search on "IAS 16", "FIFO", "Trial Balance" across lessons/definitions/questions/references. |
| Auth | Auth.js v5 + Prisma adapter | Email, Google, Apple; role-based access (Student / Lecturer / Content Editor / Admin) stored on `User.role`. |
| Versioning | `LessonRevision` snapshots + `status` workflow (DRAFT → IN_REVIEW → PUBLISHED) | Editors draft, admins approve; published content is immutable history. |
| Offline | PWA + saved lessons cached via service worker | Optimized for intermittent Nigerian connectivity. |

## 3. Content pipeline

```
Source material (ICAN packs, textbooks, IFRS/IAS, CAMA, FIRS…)
   → Admin panel: create Lesson + typed Sections, attach References/Standards
   → Approval workflow (Editor drafts, Admin publishes)
   → On publish:
        1. Re-index lesson in Meilisearch
        2. Chunk + embed sections into KnowledgeChunk (pgvector) for the AI tutor
        3. Revision snapshot saved
```

Every chunk carries its provenance (book/author/chapter/standard/section), so the tutor
can cite "Igben, R.O. — *Financial Accounting Made Simple*, Ch. 4" or "IAS 16 ¶43".

## 4. Folder structure

```
accounting-scholar/
├── docs/                  # architecture, guides (this file)
├── prisma/
│   └── schema.prisma      # full knowledge-base schema (see §5)
├── public/                # static assets, PWA manifest, icons
└── src/
    ├── app/
    │   ├── (marketing)/   # home, about, blog — static/ISR
    │   ├── (learn)/       # courses, subjects, lessons, glossary, search
    │   ├── (student)/     # dashboard, bookmarks, progress, achievements
    │   ├── (auth)/        # sign-in, sign-up, reset
    │   ├── admin/         # role-gated CMS
    │   └── api/           # route handlers (auth, search, tutor, quiz)
    ├── components/
    │   ├── ui/            # shadcn-style primitives (button, card, …)
    │   ├── site/          # navbar, footer, theme toggle
    │   ├── lesson/        # section renderers, diagrams, worked examples
    │   └── quiz/          # question player, results
    ├── lib/
    │   ├── db.ts          # Prisma client singleton
    │   ├── auth.ts        # Auth.js config
    │   ├── search.ts      # Meilisearch client + indexers
    │   ├── rag/           # chunking, embedding, retrieval, tutor prompt
    │   └── curriculum.ts  # canonical learning-path definition
    └── generated/prisma/  # Prisma client (generated)
```

## 5. Data model (summary — full schema in `prisma/schema.prisma`)

- **Curriculum:** `Subject → Module → Lesson → LessonSection` (typed by `SectionKind`:
  DEFINITION, WHY_IT_EXISTS, HISTORY, THEORY, SCHOOL_OF_THOUGHT, EXPLANATION,
  WORKED_EXAMPLE, NIGERIAN_EXAMPLE, GLOBAL_EXAMPLE, EXAM_TIP, COMMON_MISTAKE,
  INTERVIEW_QUESTION, BUSINESS_SCENARIO, PRACTICE, SOLUTION).
- **Assessment:** `Question` (MCQ/theory/practical) with `QuestionOption`s, grouped into
  `Quiz`zes; `QuizAttempt`/`AttemptAnswer` record student work for "review mistakes".
- **Scholarship:** `Book`, `Author`, `Standard` (IFRS/IAS/ISA/CAMA/FIRS/ICAN/ANAN),
  `Reference` join → every lesson/question cites its sources.
- **Media:** `MediaAsset` (diagram, image, video, PDF) stored in Cloudinary/S3, rows in DB.
- **Learning aids:** `GlossaryTerm`, `Faq`, `Flashcard`.
- **Students:** `User` (+Auth.js `Account`/`Session`), `LessonProgress`, `Bookmark`,
  `Achievement`/`UserAchievement`, `Certificate`.
- **AI:** `KnowledgeChunk` (text + pgvector embedding + provenance), `TutorConversation`
  / `TutorMessage` with stored citations.
- **Governance:** `Lesson.status` workflow + `LessonRevision` snapshots (versioning).

## 6. Build roadmap (incremental)

| # | Increment | Status |
|---|---|---|
| 1 | Architecture, DB schema, scaffold, design system, homepage | ✅ |
| 2 | Auth (Auth.js: email + Google + Apple, roles) + local Postgres (`npm run db:start`) | ✅ |
| 3 | Lesson pages + curriculum browsing (courses/subjects/modules), seed content (`npm run db:seed`) | ✅ |
| 4 | Search (Meilisearch: `npm run search:start` + `search:index`) + glossary | ✅ |
| 5 | AI Tutor (RAG over KnowledgeChunk via Meilisearch retrieval, strict citations, refusal-first grounding; needs ANTHROPIC_API_KEY) | ✅ |
| 5b | Vector retrieval upgrade (pgvector embeddings) when production DB lands | |
| 6 | Quizzes, practice questions, timed mock exams, flashcards (seed in `prisma/seed-assessment.ts`; server-side grading) | ✅ |
| 7 | Student dashboard: lesson progress + continue learning, bookmarks, achievements (`src/lib/achievements.ts` award engine) | ✅ |
| 8 | Admin panel: lesson CMS + section editor, DRAFT→IN_REVIEW→PUBLISHED workflow with revision snapshots + auto-reindex on publish, user roles, analytics overview (`/admin`; promote via `npx tsx scripts/make-admin.ts <email>`). Media uploads deferred to 10 (needs Cloudinary keys); quiz CMS deferred | ✅ |
| 9 | AI Study Mode — lesson-grounded revision notes, generated flashcards, MCQs, essay marking points, and step-by-step workings (requires `ANTHROPIC_API_KEY`) | ✅ |
| 10 | PWA/offline, SEO, analytics, CI/CD (GitHub Actions → Vercel + Railway), media uploads (Cloudinary), quiz CMS | next |

## 7. Environments & deployment

- **Local:** `npm run dev` + Postgres (Docker or Railway dev DB) + Meilisearch (Docker).
- **Production:** Vercel (app) · Railway (Postgres + pgvector, Meilisearch) ·
  Cloudinary (media) · GitHub Actions (lint, typecheck, test, prisma migrate deploy).
- Secrets via `.env` — see `.env.example` for the full list.
