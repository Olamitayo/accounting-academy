# Accounting Scholar Nigeria

The best online Accounting learning platform in Africa — Nigerian curriculum
(WAEC/NECO, Polytechnic, University, ICAN, ANAN, ATSWA) plus international
standards (IFRS, IAS, ISA, ACCA), taught in the simplest language possible
while remaining academically accurate.

📐 **Start here:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — system design,
data model, folder structure, and the incremental build roadmap.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
Prisma 7 + PostgreSQL (pgvector) · Auth.js · Meilisearch · Claude/OpenAI (RAG tutor) ·
Cloudinary · Vercel + Railway

## Getting started

```bash
# Requires Node 22+. On this machine Node lives at ~/.local/node/bin.
npm install
cp .env.example .env    # fill in secrets (see comments in the file)
npm run db:start        # local PostgreSQL 18 (embedded-postgres, port 5502)
npx prisma migrate dev  # create/update tables
npm run db:seed         # load the curriculum content
npm run search:start    # local Meilisearch (binary at ~/.local/bin, port 7700)
npm run search:index    # build the search index from Postgres
npm run dev             # http://localhost:3000
```

Database schema: [prisma/schema.prisma](prisma/schema.prisma) —
`npx prisma validate` / `npx prisma generate` work without a database;
`npx prisma migrate dev` needs a PostgreSQL instance with the `vector`
extension.

## Status

Increment 1 of 10 complete: architecture, full knowledge-base schema, design
system, homepage. See the roadmap table in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#6-build-roadmap-incremental).
