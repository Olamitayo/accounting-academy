/**
 * Assessment seed content: MCQ bank, quizzes (lesson quizzes, module test,
 * timed mock exam) and flashcards. Questions are keyed to lessons by slug.
 */
import type { Difficulty, QuizKind, Track } from "../src/generated/prisma/enums";

export type SeedOption = {
  label: string;
  text: string;
  correct?: boolean;
  explanation?: string;
};

export type SeedQuestion = {
  key: string; // referenced by quizzes
  lesson: string; // lesson slug
  difficulty?: Difficulty;
  tracks?: Track[];
  prompt: string;
  options: SeedOption[];
  solution: string;
  hints?: string[];
  examSource?: string;
};

export type SeedQuiz = {
  kind: QuizKind;
  lesson?: string; // lesson slug for LESSON_QUIZ
  title: string;
  description: string;
  timeLimitMin?: number;
  passMarkPct?: number;
  questions: string[]; // question keys, in order
};

export type SeedFlashcard = { lesson: string; front: string; back: string };

const CORE: Track[] = ["SECONDARY", "TERTIARY", "ICAN", "ANAN", "ATSWA", "ACCA"];

export const QUESTIONS: SeedQuestion[] = [
  // ── What is Accounting? ────────────────────────────────────────────────
  {
    key: "wia-definition",
    lesson: "what-is-accounting",
    tracks: CORE,
    prompt:
      "According to the American Accounting Association, accounting is the process of ______, measuring and communicating economic information.",
    options: [
      { label: "A", text: "auditing", explanation: "Auditing is a separate branch that examines completed records." },
      { label: "B", text: "identifying", correct: true, explanation: "The AAA definition names identifying, measuring and communicating." },
      { label: "C", text: "budgeting", explanation: "Budgeting is a management accounting activity, not part of the definition." },
      { label: "D", text: "taxing", explanation: "Taxation uses accounting information but is not in the definition." },
    ],
    solution:
      "The AAA (1966) definition: accounting is the process of **identifying, measuring and communicating** economic information to permit informed judgements and decisions by users.",
    hints: ["Recall the three verbs in the AAA definition."],
  },
  {
    key: "wia-bookkeeping",
    lesson: "what-is-accounting",
    tracks: CORE,
    prompt: "Which statement best distinguishes bookkeeping from accounting?",
    options: [
      { label: "A", text: "Bookkeeping is done by computers; accounting is done by people." },
      { label: "B", text: "Bookkeeping records transactions; accounting also classifies, summarises, interprets and communicates.", correct: true, explanation: "Bookkeeping is only the recording stage — the first part of accounting." },
      { label: "C", text: "Bookkeeping is for companies; accounting is for sole traders." },
      { label: "D", text: "There is no difference between them." },
    ],
    solution:
      "Bookkeeping is the routine **recording** of transactions. Accounting covers the whole journey: recording plus classifying, summarising, interpreting and communicating results to users.",
    hints: ["Think about scope: which one is a subset of the other?"],
  },
  {
    key: "wia-drawings",
    lesson: "what-is-accounting",
    tracks: CORE,
    prompt:
      "Chief Okoro takes ₦50,000 from his supermarket's cash box to pay his daughter's school fees. In the business's books this is recorded as:",
    options: [
      { label: "A", text: "School fees expense", explanation: "Personal spending is never a business expense — that would understate profit." },
      { label: "B", text: "Salaries expense" },
      { label: "C", text: "Drawings", correct: true, explanation: "The business entity concept separates the owner from the business; owner withdrawals are drawings." },
      { label: "D", text: "A business loan to the owner" },
    ],
    solution:
      "Under the **business entity concept** the owner is separate from the business, so personal withdrawals are **drawings** — a reduction of capital, not an expense.",
    hints: ["Which concept separates the owner from the business?"],
    examSource: "WAEC-style",
  },
  {
    key: "wia-branches",
    lesson: "what-is-accounting",
    tracks: CORE,
    prompt: "Which of the following is NOT a branch of accounting?",
    options: [
      { label: "A", text: "Cost accounting" },
      { label: "B", text: "Auditing" },
      { label: "C", text: "Photosynthesis accounting", correct: true, explanation: "Not a real branch — the others are core branches of the discipline." },
      { label: "D", text: "Taxation" },
    ],
    solution:
      "The main branches include financial, cost and management accounting, auditing, taxation and public sector accounting.",
  },
  {
    key: "wia-records",
    lesson: "what-is-accounting",
    tracks: CORE,
    prompt:
      "Adaobi's bakery keeps no records. Her microfinance bank refused her loan application. The MOST likely reason is:",
    options: [
      { label: "A", text: "Banks do not lend to bakeries" },
      { label: "B", text: "She could not provide financial statements as evidence of income", correct: true, explanation: "Lenders need accounting information to assess ability to repay." },
      { label: "C", text: "Her business is too profitable" },
      { label: "D", text: "Bakeries are exempt from tax" },
    ],
    solution:
      "Lenders are key **external users** of accounting information — without records, a business cannot demonstrate its ability to repay, so credit is refused.",
  },

  // ── History and Evolution ──────────────────────────────────────────────
  {
    key: "hist-pacioli",
    lesson: "history-and-evolution-of-accounting",
    tracks: CORE,
    prompt: "Luca Pacioli is regarded as the father of modern accounting because he:",
    options: [
      { label: "A", text: "invented money" },
      { label: "B", text: "published the first printed description of double entry in 1494", correct: true, explanation: "His Summa de Arithmetica documented the Venetian merchants' method." },
      { label: "C", text: "founded ICAN" },
      { label: "D", text: "wrote the first IFRS standard" },
    ],
    solution:
      "Pacioli's 1494 book *Summa de Arithmetica* contained the first published description of the **double entry system** — he documented it; merchants had used it before him.",
  },
  {
    key: "hist-ican",
    lesson: "history-and-evolution-of-accounting",
    tracks: ["SECONDARY", "TERTIARY", "ICAN", "ANAN", "ATSWA"],
    prompt: "The Institute of Chartered Accountants of Nigeria (ICAN) was established in:",
    options: [
      { label: "A", text: "1960" },
      { label: "B", text: "1965", correct: true, explanation: "By Act of Parliament No. 15 of 1965." },
      { label: "C", text: "1993", explanation: "1993 is ANAN's charter year." },
      { label: "D", text: "2011", explanation: "2011 is when the FRCN was created." },
    ],
    solution:
      "ICAN was established in **1965** by Act No. 15. Remember the ladder: ICAN 1965 → ANAN 1993 → FRCN 2011 → IFRS adoption 2012.",
    hints: ["It's the earliest of the Nigerian milestone dates."],
  },

  // ── Users of Accounting Information ────────────────────────────────────
  {
    key: "users-primary",
    lesson: "users-of-accounting-information",
    tracks: ["TERTIARY", "ICAN", "ANAN", "ACCA"],
    prompt:
      "According to the IFRS Conceptual Framework, the PRIMARY users of general purpose financial reports are:",
    options: [
      { label: "A", text: "Employees and trade unions" },
      { label: "B", text: "Government and tax authorities" },
      { label: "C", text: "Existing and potential investors, lenders and other creditors", correct: true, explanation: "These users cannot demand information directly and rely on general purpose reports." },
      { label: "D", text: "Customers and the general public" },
    ],
    solution:
      "The Conceptual Framework names **existing and potential investors, lenders and other creditors** as primary users — they rely on general purpose reports because they cannot demand information directly.",
    examSource: "ICAN Foundation-style",
  },
  {
    key: "users-firs",
    lesson: "users-of-accounting-information",
    tracks: CORE,
    prompt: "The Federal Inland Revenue Service (FIRS) uses a company's accounting information mainly to:",
    options: [
      { label: "A", text: "decide whether to buy the company's shares" },
      { label: "B", text: "determine the correct tax due", correct: true, explanation: "FIRS is the government's tax authority." },
      { label: "C", text: "set the company's selling prices" },
      { label: "D", text: "recruit the company's staff" },
    ],
    solution:
      "FIRS is an **external user** whose information need is assessing the **correct tax** payable — always name the specific agency in Nigerian exam answers.",
  },
  {
    key: "users-classify",
    lesson: "users-of-accounting-information",
    tracks: CORE,
    prompt: "Which of the following is an INTERNAL user of accounting information?",
    options: [
      { label: "A", text: "A supplier deciding whether to sell on credit" },
      { label: "B", text: "The production manager planning next month's output", correct: true, explanation: "Managers are inside the business and use management accounts daily." },
      { label: "C", text: "A bank reviewing a loan application" },
      { label: "D", text: "The Corporate Affairs Commission" },
    ],
    solution:
      "Internal users work **inside** the business — owners-managers, management and employees. Suppliers, banks and regulators are external.",
  },

  // ── The Accounting Equation ────────────────────────────────────────────
  {
    key: "eq-compute",
    lesson: "the-accounting-equation",
    tracks: CORE,
    prompt: "A business has assets of ₦2,450,000 and liabilities of ₦730,000. Its capital is:",
    options: [
      { label: "A", text: "₦3,180,000", explanation: "That adds instead of subtracting — capital = assets − liabilities." },
      { label: "B", text: "₦1,720,000", correct: true, explanation: "Capital = 2,450,000 − 730,000." },
      { label: "C", text: "₦2,450,000" },
      { label: "D", text: "₦730,000" },
    ],
    solution: "Capital = Assets − Liabilities = ₦2,450,000 − ₦730,000 = **₦1,720,000**.",
    hints: ["Rearrange Assets = Capital + Liabilities."],
    examSource: "WAEC-style",
  },
  {
    key: "eq-credit-purchase",
    lesson: "the-accounting-equation",
    tracks: CORE,
    prompt: "Buying goods worth ₦90,000 on credit affects the accounting equation by:",
    options: [
      { label: "A", text: "increasing assets and increasing liabilities", correct: true, explanation: "Inventory (asset) up ₦90,000; trade payable (liability) up ₦90,000." },
      { label: "B", text: "decreasing assets and decreasing liabilities" },
      { label: "C", text: "increasing assets and decreasing capital" },
      { label: "D", text: "no effect until the goods are paid for", explanation: "Credit transactions are recorded when they occur, not when paid." },
    ],
    solution:
      "A credit purchase raises **inventory (asset)** and creates a **creditor (liability)** of equal amount — cash is untouched until payment.",
  },
  {
    key: "eq-closing-capital",
    lesson: "the-accounting-equation",
    tracks: CORE,
    prompt:
      "Opening capital ₦600,000; profit for the year ₦250,000; drawings ₦90,000. Closing capital is:",
    options: [
      { label: "A", text: "₦940,000", explanation: "That adds drawings instead of subtracting them." },
      { label: "B", text: "₦760,000", correct: true, explanation: "600,000 + 250,000 − 90,000." },
      { label: "C", text: "₦440,000" },
      { label: "D", text: "₦850,000" },
    ],
    solution:
      "Closing capital = opening capital + profit − drawings = 600,000 + 250,000 − 90,000 = **₦760,000**.",
    hints: ["Profit grows capital; drawings shrink it."],
  },
  {
    key: "eq-asset-swap",
    lesson: "the-accounting-equation",
    tracks: CORE,
    prompt: "A business buys a machine for ₦300,000 paying by bank transfer. Total assets:",
    options: [
      { label: "A", text: "increase by ₦300,000" },
      { label: "B", text: "decrease by ₦300,000" },
      { label: "C", text: "remain unchanged", correct: true, explanation: "One asset (bank) falls while another (machine) rises by the same amount." },
      { label: "D", text: "increase by ₦600,000" },
    ],
    solution:
      "This is an **asset swap**: Machine +₦300,000, Bank −₦300,000. Total assets — and the whole equation — are unchanged.",
  },

  // ── The Double Entry Principle ─────────────────────────────────────────
  {
    key: "de-deadclic",
    lesson: "the-double-entry-principle",
    tracks: CORE,
    prompt: "Using DEAD CLIC, a debit entry increases:",
    options: [
      { label: "A", text: "liabilities, income and capital", explanation: "Those are increased by credits (CLIC)." },
      { label: "B", text: "expenses, assets and drawings", correct: true, explanation: "Debit ↑ Expenses, Assets, Drawings (DEAD)." },
      { label: "C", text: "income only" },
      { label: "D", text: "capital only" },
    ],
    solution:
      "**DEAD CLIC**: **D**ebit increases **E**xpenses, **A**ssets, **D**rawings; **C**redit increases **L**iabilities, **I**ncome, **C**apital.",
    hints: ["D-E-A-D: what do the letters stand for?"],
  },
  {
    key: "de-cash-sales",
    lesson: "the-double-entry-principle",
    tracks: CORE,
    prompt: "The double entry for cash sales of ₦90,000 is:",
    options: [
      { label: "A", text: "Dr Sales ₦90,000; Cr Cash ₦90,000", explanation: "Reversed — sales is income, increased by a credit." },
      { label: "B", text: "Dr Cash ₦90,000; Cr Sales ₦90,000", correct: true, explanation: "Cash (asset) up = debit; Sales (income) up = credit." },
      { label: "C", text: "Dr Purchases ₦90,000; Cr Cash ₦90,000" },
      { label: "D", text: "Dr Cash ₦90,000; Cr Capital ₦90,000" },
    ],
    solution:
      "Cash (an asset) increases → **debit Cash**. Sales (income) increases → **credit Sales**. Cash sales always touch two accounts.",
    examSource: "ATSWA-style",
  },
  {
    key: "de-credit-purchase",
    lesson: "the-double-entry-principle",
    tracks: CORE,
    prompt: "Goods for resale bought on credit from Musa Ltd for ₦350,000 are recorded as:",
    options: [
      { label: "A", text: "Dr Musa Ltd; Cr Purchases" },
      { label: "B", text: "Dr Purchases; Cr Bank", explanation: "No cash moved — this was a credit purchase." },
      { label: "C", text: "Dr Purchases; Cr Musa Ltd (payable)", correct: true, explanation: "Purchases (expense-type) up = debit; liability to Musa Ltd up = credit." },
      { label: "D", text: "Dr Equipment; Cr Musa Ltd" },
    ],
    solution:
      "Dr **Purchases** ₦350,000 (goods for resale), Cr **Musa Ltd** ₦350,000 (a payable). Bank is only touched when payment is made later.",
  },
  {
    key: "de-drawings-goods",
    lesson: "the-double-entry-principle",
    tracks: ["TERTIARY", "ICAN", "ANAN", "ATSWA", "ACCA"],
    prompt: "The owner takes goods costing ₦15,000 for family use. The entry is:",
    options: [
      { label: "A", text: "Dr Drawings; Cr Purchases", correct: true, explanation: "Goods withdrawn by the owner are taken out at cost." },
      { label: "B", text: "Dr Purchases; Cr Drawings" },
      { label: "C", text: "Dr Drawings; Cr Sales", explanation: "No sale occurred — the goods left at cost, not selling price." },
      { label: "D", text: "Dr Expenses; Cr Cash" },
    ],
    solution:
      "Goods withdrawn for personal use: **Dr Drawings, Cr Purchases** at cost — the business did not sell them, so Sales is not involved.",
    examSource: "ICAN Foundation-style",
  },
  {
    key: "de-balance",
    lesson: "the-double-entry-principle",
    tracks: CORE,
    prompt: "In every double entry transaction:",
    options: [
      { label: "A", text: "exactly two accounts must always be used", explanation: "Compound entries touch three or more accounts — it's the totals that must match." },
      { label: "B", text: "total debits must equal total credits", correct: true, explanation: "The defining rule — even compound entries balance in total." },
      { label: "C", text: "cash must always be one of the accounts" },
      { label: "D", text: "the debit entry is always made first in time" },
    ],
    solution:
      "The rule is **equal debits and credits** — possibly across more than two lines (a compound entry), like a POS agent's Dr Bank 20,200 / Cr Cash 20,000 / Cr Commission 200.",
  },
];

export const QUIZZES: SeedQuiz[] = [
  {
    kind: "LESSON_QUIZ",
    lesson: "what-is-accounting",
    title: "What is Accounting? — Quiz",
    description: "Five quick questions on the meaning and purpose of accounting.",
    questions: ["wia-definition", "wia-bookkeeping", "wia-drawings", "wia-branches", "wia-records"],
  },
  {
    kind: "LESSON_QUIZ",
    lesson: "the-accounting-equation",
    title: "The Accounting Equation — Quiz",
    description: "Computations and effects on Assets = Capital + Liabilities.",
    questions: ["eq-compute", "eq-credit-purchase", "eq-closing-capital", "eq-asset-swap"],
  },
  {
    kind: "LESSON_QUIZ",
    lesson: "the-double-entry-principle",
    title: "The Double Entry Principle — Quiz",
    description: "Debits, credits and journal entries — DEAD CLIC in action.",
    questions: ["de-deadclic", "de-cash-sales", "de-credit-purchase", "de-drawings-goods", "de-balance"],
  },
  {
    kind: "MODULE_TEST",
    lesson: "what-is-accounting", // anchor lesson for linking
    title: "Introduction to Accounting — Module Test",
    description: "Covers meaning, history and users of accounting information.",
    passMarkPct: 60,
    questions: [
      "wia-definition", "wia-bookkeeping", "wia-branches",
      "hist-pacioli", "hist-ican",
      "users-primary", "users-firs", "users-classify",
    ],
  },
  {
    kind: "MOCK_EXAM",
    title: "Foundation Mock Exam",
    description:
      "Twelve exam-style questions across everything published so far. 15 minutes — just like the real thing.",
    timeLimitMin: 15,
    passMarkPct: 50,
    questions: [
      "wia-definition", "wia-drawings", "wia-records",
      "hist-pacioli", "hist-ican",
      "users-primary", "users-classify",
      "eq-compute", "eq-closing-capital",
      "de-deadclic", "de-cash-sales", "de-drawings-goods",
    ],
  },
];

export const FLASHCARDS: SeedFlashcard[] = [
  { lesson: "what-is-accounting", front: "Define accounting (AAA, 1966)", back: "The process of identifying, measuring and communicating economic information to permit informed judgements and decisions by users." },
  { lesson: "what-is-accounting", front: "Bookkeeping vs accounting", back: "Bookkeeping = recording only. Accounting = recording + classifying + summarising + interpreting + communicating." },
  { lesson: "what-is-accounting", front: "Business entity concept", back: "The business is separate from its owner — owner withdrawals are drawings, never business expenses." },
  { lesson: "what-is-accounting", front: "Nigeria's accounting milestones", back: "ICAN 1965 · ANAN 1993 · FRCN 2011 · IFRS adoption 2012." },
  { lesson: "what-is-accounting", front: "Father of accounting?", back: "Luca Pacioli — Summa de Arithmetica (1494), first printed description of double entry." },
  { lesson: "the-accounting-equation", front: "The accounting equation", back: "Assets = Capital + Liabilities — true at every moment." },
  { lesson: "the-accounting-equation", front: "Capital, rearranged", back: "Capital = Assets − Liabilities." },
  { lesson: "the-accounting-equation", front: "Closing capital formula", back: "Closing capital = Opening capital + Profit − Drawings (+ new capital introduced)." },
  { lesson: "the-accounting-equation", front: "Credit purchase effect", back: "Assets ↑ (inventory) and Liabilities ↑ (creditor) — cash untouched until payment." },
  { lesson: "the-double-entry-principle", front: "DEAD CLIC", back: "Debit ↑ Expenses, Assets, Drawings — Credit ↑ Liabilities, Income, Capital." },
  { lesson: "the-double-entry-principle", front: "Cash sales entry", back: "Dr Cash / Cr Sales." },
  { lesson: "the-double-entry-principle", front: "Credit purchase entry", back: "Dr Purchases / Cr Supplier (payable)." },
  { lesson: "the-double-entry-principle", front: "Owner takes goods for personal use", back: "Dr Drawings / Cr Purchases — at cost, not selling price." },
  { lesson: "the-double-entry-principle", front: "Golden rule of double entry", back: "Total debits must equal total credits — even in compound entries." },
  { lesson: "the-double-entry-principle", front: "Which side does an asset balance b/d?", back: "Debit side." },
];
