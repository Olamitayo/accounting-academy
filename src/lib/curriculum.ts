/**
 * Canonical learning path — the master module sequence from beginner to
 * professional. Mirrors the Subject/Module hierarchy in prisma/schema.prisma;
 * used for marketing pages and as the seed source for the database.
 */

export type CurriculumStage = {
  slug: string;
  title: string;
  blurb: string;
  level: "Foundation" | "Intermediate" | "Advanced" | "Professional";
};

export const LEARNING_PATH: CurriculumStage[] = [
  {
    slug: "introduction-to-accounting",
    title: "Introduction to Accounting",
    blurb: "Meaning, history, evolution, and the schools of thought behind the craft.",
    level: "Foundation",
  },
  {
    slug: "concepts-principles-conventions",
    title: "Concepts, Principles & Conventions",
    blurb: "Going concern, accruals, prudence, consistency — and why each rule exists.",
    level: "Foundation",
  },
  {
    slug: "double-entry",
    title: "Double Entry",
    blurb: "The debit-and-credit engine that powers every set of books ever kept.",
    level: "Foundation",
  },
  {
    slug: "journal-and-ledger",
    title: "Journal & Ledger",
    blurb: "Recording transactions the way a Lagos trading business actually would.",
    level: "Foundation",
  },
  {
    slug: "trial-balance-adjustments",
    title: "Trial Balance & Adjustments",
    blurb: "Balancing the books, then handling accruals, prepayments and depreciation.",
    level: "Foundation",
  },
  {
    slug: "financial-statements",
    title: "Financial Statements",
    blurb: "Profit or loss, financial position, and cash flow — built line by line.",
    level: "Intermediate",
  },
  {
    slug: "partnership-accounts",
    title: "Partnership Accounts",
    blurb: "Capital, current accounts, profit sharing, admission and dissolution.",
    level: "Intermediate",
  },
  {
    slug: "company-accounts",
    title: "Company Accounts",
    blurb: "Shares, debentures and published accounts under CAMA 2020.",
    level: "Intermediate",
  },
  {
    slug: "cost-accounting",
    title: "Cost Accounting",
    blurb: "Materials, labour, overheads, FIFO/LIFO, job and process costing.",
    level: "Intermediate",
  },
  {
    slug: "management-accounting",
    title: "Management Accounting",
    blurb: "Budgets, variances, CVP analysis and decisions managers actually face.",
    level: "Advanced",
  },
  {
    slug: "auditing",
    title: "Auditing & Assurance",
    blurb: "ISA-based audit process, evidence, ethics and the auditor's report.",
    level: "Advanced",
  },
  {
    slug: "taxation",
    title: "Taxation",
    blurb: "Nigerian personal and company tax, VAT and FIRS practice.",
    level: "Advanced",
  },
  {
    slug: "public-sector-accounting",
    title: "Public Sector Accounting",
    blurb: "Government accounting, IPSAS and public finance management.",
    level: "Advanced",
  },
  {
    slug: "ifrs",
    title: "IFRS & IAS Standards",
    blurb: "IAS 16, IAS 2, IFRS 15, IFRS 16 and friends — standard by standard.",
    level: "Professional",
  },
  {
    slug: "professional-ethics",
    title: "Professional Ethics",
    blurb: "The IESBA code, ICAN/ANAN rules, and judgement in grey areas.",
    level: "Professional",
  },
  {
    slug: "advanced-accounting",
    title: "Advanced Accounting",
    blurb: "Consolidations, corporate reporting and complex transactions.",
    level: "Professional",
  },
];

export const EXAM_TRACKS = [
  "WAEC / NECO",
  "Polytechnic (ND/HND)",
  "University (B.Sc.)",
  "ICAN",
  "ANAN",
  "ATSWA",
  "ACCA",
] as const;

/** The teaching template every lesson follows (SectionKind in the schema). */
export const LESSON_TEMPLATE = [
  "Definition",
  "Why it exists",
  "History",
  "Theories & schools of thought",
  "Plain-language explanation",
  "Diagrams & flowcharts",
  "Worked examples",
  "Nigerian examples",
  "Global examples",
  "Examination tips",
  "Common mistakes",
  "Interview questions",
  "Real business scenarios",
  "Practice questions & solutions",
] as const;
