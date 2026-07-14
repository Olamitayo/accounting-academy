/**
 * Curriculum seed content — the initial verified knowledge base.
 * Every lesson follows the platform's teaching template (SectionKind).
 * Amounts are in Naira; examples favour Nigerian businesses.
 */
import type { SectionKind, Track } from "../src/generated/prisma/enums";

export type SeedSection = { kind: SectionKind; heading?: string; body: string };
export type SeedReference = { book?: string; standard?: string; chapter?: string; note?: string };
export type SeedLesson = {
  slug: string;
  title: string;
  summary: string;
  estMinutes: number;
  sections: SeedSection[];
  references?: SeedReference[];
  glossary?: string[];
};
export type SeedModule = {
  slug: string;
  title: string;
  description: string;
  tracks: Track[];
  lessons: SeedLesson[];
};
export type SeedSubject = {
  slug: string;
  title: string;
  description: string;
  iconKey?: string;
  modules: SeedModule[];
};

// ── Authors & books (cited throughout) ──────────────────────────────────────

export const AUTHORS = [
  { key: "wood", name: "Frank Wood & Alan Sangster" },
  { key: "igben", name: "R. O. Igben" },
  { key: "longe", name: "O. A. Longe & R. A. Kazeem" },
  { key: "ican", name: "Institute of Chartered Accountants of Nigeria (ICAN)" },
];

export const BOOKS = [
  {
    key: "wood1",
    title: "Business Accounting 1",
    edition: "14th",
    publisher: "Pearson",
    year: 2018,
    author: "wood",
  },
  {
    key: "igben1",
    title: "Financial Accounting Made Simple, Volume 1",
    edition: "5th",
    publisher: "ROI Publishers",
    year: 2021,
    author: "igben",
  },
  {
    key: "longe",
    title: "Essential Financial Accounting for Senior Secondary Schools",
    edition: "4th",
    publisher: "Tonad Publishers",
    year: 2019,
    author: "longe",
  },
  {
    key: "ican-fa",
    title: "ICAN Study Text: Financial Accounting (Foundation Level)",
    publisher: "Emile Woolf International / ICAN",
    year: 2023,
    author: "ican",
  },
];

export const STANDARDS = [
  {
    code: "Conceptual Framework",
    body: "IFRS" as const,
    title: "Conceptual Framework for Financial Reporting (2018)",
    summary:
      "Sets out the objective of financial reporting, qualitative characteristics of useful information, and the definitions of assets, liabilities, equity, income and expenses.",
  },
  {
    code: "IAS 1",
    body: "IAS" as const,
    title: "Presentation of Financial Statements",
    summary:
      "Prescribes the overall structure and minimum content of a complete set of financial statements.",
  },
  {
    code: "CAMA 2020",
    body: "CAMA" as const,
    title: "Companies and Allied Matters Act 2020 (Nigeria)",
    summary:
      "Nigeria's principal company legislation; Part XVI governs financial statements and audit requirements for companies.",
  },
];

// ── Glossary ────────────────────────────────────────────────────────────────

export const GLOSSARY = [
  {
    slug: "asset",
    term: "Asset",
    definition:
      "A resource a business owns or controls that is expected to bring future benefit — cash, stock, equipment, or money owed to it by customers.",
    example:
      "The delivery motorcycle a Lagos logistics rider uses for dispatch is an asset of the business.",
  },
  {
    slug: "liability",
    term: "Liability",
    definition:
      "An amount the business owes to outsiders — loans, unpaid suppliers, or expenses not yet settled.",
    example:
      "Money a boutique in Aba owes its fabric supplier is a liability until it is paid.",
  },
  {
    slug: "capital",
    term: "Capital (Owner's Equity)",
    definition:
      "The owner's stake in the business: what the owner invested plus profits kept in the business, minus drawings.",
    example:
      "If Chinedu starts a barbing salon with ₦500,000 of his savings, his capital is ₦500,000.",
  },
  {
    slug: "debit",
    term: "Debit (Dr)",
    definition:
      "The left-hand side of an account. Debits increase assets and expenses, and decrease liabilities, capital and income.",
  },
  {
    slug: "credit",
    term: "Credit (Cr)",
    definition:
      "The right-hand side of an account. Credits increase liabilities, capital and income, and decrease assets and expenses.",
  },
  {
    slug: "double-entry",
    term: "Double Entry",
    definition:
      "The rule that every transaction is recorded twice — a debit in one account and an equal credit in another — so the books always balance.",
  },
  {
    slug: "ledger",
    term: "Ledger",
    definition:
      "The book (or file) that holds all the accounts of a business, one account per page or record.",
  },
  {
    slug: "trial-balance",
    term: "Trial Balance",
    definition:
      "A list of all ledger account balances at a date, arranged in debit and credit columns, used to check that total debits equal total credits.",
  },
  {
    slug: "bookkeeping",
    term: "Bookkeeping",
    definition:
      "The routine recording of daily transactions. It is the first stage of accounting, not the whole of it.",
  },
  {
    slug: "financial-statements",
    term: "Financial Statements",
    definition:
      "The formal reports produced from accounting records — statement of profit or loss, statement of financial position, and cash flow statement, among others.",
  },
];

// ── Lessons ─────────────────────────────────────────────────────────────────

const whatIsAccounting: SeedLesson = {
  slug: "what-is-accounting",
  title: "What is Accounting?",
  summary:
    "The meaning of accounting, why every business — from a roadside kiosk to Dangote Cement — depends on it, and how it differs from bookkeeping.",
  estMinutes: 20,
  glossary: ["asset", "liability", "capital", "bookkeeping", "financial-statements"],
  references: [
    { book: "igben1", chapter: "Chapter 1", note: "Nature and purpose of accounting" },
    { book: "wood1", chapter: "Chapter 1" },
    { book: "ican-fa", chapter: "Chapter 1" },
    { standard: "Conceptual Framework", chapter: "Chapter 1", note: "Objective of financial reporting" },
  ],
  sections: [
    {
      kind: "DEFINITION",
      heading: "Definition",
      body: `The American Accounting Association (AAA, 1966) gives the classic definition:

> **Accounting** is the process of *identifying*, *measuring* and *communicating* economic information to permit informed judgements and decisions by users of the information.

In plain language: accounting is **keeping track of a business's money story and telling that story to the people who need it** — the owner, the bank, the tax office, investors.

Three verbs carry the whole definition:

| Verb | What it means in practice |
| --- | --- |
| Identifying | Spotting which events affect the business's money (a sale does; the weather does not) |
| Measuring | Putting a reliable Naira figure on each event |
| Communicating | Summarising the figures into reports people can actually use |`,
    },
    {
      kind: "WHY_IT_EXISTS",
      heading: "Why accounting exists",
      body: `Accounting exists because **memory fails, trust needs evidence, and decisions need numbers**.

1. **Stewardship** — when the person managing money is not the owner (a shop attendant, a company's directors), accounting is how they account for what was entrusted to them. This is the oldest reason and the origin of the word itself.
2. **Decision-making** — should you restock? borrow? expand to a second shop? Only the figures can say.
3. **Legal duty** — Nigerian companies **must** keep accounting records and file financial statements under the Companies and Allied Matters Act (CAMA 2020), and every taxable business must support its tax returns with records acceptable to FIRS.
4. **Raising money** — no Nigerian bank will grant a facility, and no serious investor will fund a startup, without financial statements.`,
    },
    {
      kind: "HISTORY",
      heading: "A short history",
      body: `- **Ancient records (c. 3000 BC)** — clay-tablet records of grain and cattle in Mesopotamia; accounting is older than writing for any other purpose.
- **1494 — Luca Pacioli**, an Italian monk and mathematician, published *Summa de Arithmetica*, the first printed description of **double entry bookkeeping**. He earned the title *father of accounting*.
- **Industrial revolution (1800s)** — companies grew beyond their owners; the profession of the independent accountant and auditor was born.
- **Nigeria:** formal accounting arrived with colonial trading companies (e.g. the Royal Niger Company). The **Institute of Chartered Accountants of Nigeria (ICAN)** was established by an Act of Parliament in **1965**; the **Association of National Accountants of Nigeria (ANAN)** received its charter in **1993**; the **Financial Reporting Council of Nigeria (FRCN)** was created in **2011**, and Nigeria adopted **IFRS** for public interest entities in **2012**.`,
    },
    {
      kind: "THEORY",
      heading: "Underlying theories",
      body: `Two theories explain what financial reporting is *for*:

- **Stewardship (accountability) theory** — reports exist so managers can render account to owners. Emphasis: honesty, completeness, the past.
- **Decision-usefulness theory** — reports exist to help users predict and decide. Emphasis: relevance, timeliness, the future. This is the view the IFRS *Conceptual Framework* adopts: the objective of financial reporting is to provide information **useful to existing and potential investors, lenders and other creditors** in making decisions.

Modern practice blends both: your books must faithfully report what happened *and* help users decide what happens next.`,
    },
    {
      kind: "SCHOOL_OF_THOUGHT",
      heading: "Schools of thought",
      body: `- **Proprietary school** — sees the business through the owner's eyes: assets are *the owner's* assets, profit is growth in the owner's wealth. Fits sole traders (most Nigerian SMEs).
- **Entity school** — treats the business as a person separate from its owner. The business owns its assets and owes its owner the capital. This is the view behind the **business entity concept** and behind company law: under CAMA a company is a separate legal person.

You will meet both again when we treat the accounting equation: the entity view is why the owner's capital appears as something the business *owes*.`,
    },
    {
      kind: "EXPLANATION",
      heading: "Accounting vs bookkeeping — and the branches of accounting",
      body: `**Bookkeeping** is the routine recording of transactions — the first step. **Accounting** covers the whole journey: recording → classifying → summarising → interpreting → communicating.

Think of it this way: *the bookkeeper writes the diary; the accountant tells the story and advises on the ending.*

The main branches you will study:

| Branch | Core question it answers |
| --- | --- |
| Financial accounting | What profit did we make and what do we own and owe? |
| Cost accounting | What does each product, job or service cost us? |
| Management accounting | Which decision should management take? |
| Auditing | Can these financial statements be trusted? |
| Taxation | What do we legally owe the government? |
| Public sector accounting | How were public funds used? |`,
    },
    {
      kind: "WORKED_EXAMPLE",
      heading: "Worked example — is it an accounting transaction?",
      body: `Decide whether each event should enter the accounting records of **Zaria Provisions Ltd**:

| Event | Record it? | Why |
| --- | --- | --- |
| Bought 50 cartons of noodles for ₦450,000 cash | ✅ Yes | Money measurable, affects the business |
| The manager got married | ❌ No | Personal event; no effect on business finances |
| Sold goods on credit to a school for ₦120,000 | ✅ Yes | Creates a measurable amount owed (a receivable) |
| NEPA/DisCo raised future tariffs | ❌ Not yet | No transaction until electricity is actually consumed/billed |
| Owner took ₦20,000 from the till for personal use | ✅ Yes | Drawings — reduces the business's cash and the owner's capital |

The filter is always the same two questions: **does it affect this business**, and **can it be measured reliably in money?**`,
    },
    {
      kind: "NIGERIAN_EXAMPLE",
      heading: "Nigerian example",
      body: `**Mama Nkechi's provisions shop, Onitsha.** She keeps a notebook: one page for what customers owe (*"Emeka — ₦3,500 garri"*), one for stock bought, one for daily sales. That notebook is accounting at its simplest — identifying, measuring, communicating (to herself).

At the other end of the scale, **Dangote Cement Plc** publishes audited IFRS financial statements every year because CAMA 2020 and its NGX listing demand it — hundreds of pages built on exactly the same idea as Mama Nkechi's notebook: track what came in, what went out, what is owned and what is owed.`,
    },
    {
      kind: "GLOBAL_EXAMPLE",
      heading: "Global example",
      body: `**Apple Inc.** files an annual report (Form 10-K) with the US Securities and Exchange Commission. Investors worldwide read it to decide whether to buy or sell Apple shares — decision-usefulness theory in action. The same year-end exercise happens under IFRS for companies from London to Lagos: different rulebooks, one purpose.`,
    },
    {
      kind: "EXAM_TIP",
      heading: "Examination tips",
      body: `- Learn the **AAA definition** word-for-word — *identifying, measuring, communicating* — examiners award marks for those three verbs (WAEC, ATSWA and ICAN Foundation all ask "define accounting").
- A favourite short question: **"Distinguish between bookkeeping and accounting."** Give the scope answer: bookkeeping = recording only; accounting = recording *plus* classifying, summarising, interpreting, communicating.
- When asked for **users of accounting information** or **purposes of accounting**, give the number the question demands and *explain each in one sentence* — lists without explanation lose half the marks.`,
    },
    {
      kind: "COMMON_MISTAKE",
      heading: "Common mistakes",
      body: `1. **Calling bookkeeping and accounting the same thing.** Bookkeeping is a *part* of accounting.
2. **Recording the owner's personal spending as business expense.** The business entity concept separates the two — owner's personal spending from business cash is *drawings*, never an expense.
3. **Thinking accounting is only for big companies.** Every taxable person and every registered company in Nigeria needs records; so does anyone who ever wants a bank loan.`,
    },
    {
      kind: "INTERVIEW_QUESTION",
      heading: "Interview questions",
      body: `- *"In one minute, what is accounting and why does it matter?"* — Use the three verbs, then one concrete example (a loan application needing financial statements).
- *"What is the difference between financial and management accounting?"* — Financial: external users, regulated formats, historical. Management: internal users, any useful format, forward-looking.
- *"Why did you choose accounting?"* — Employers listen for an understanding that accounting is the **language of business**, not just calculation.`,
    },
    {
      kind: "BUSINESS_SCENARIO",
      heading: "Real business scenario",
      body: `Adaobi runs a thriving small bakery in Enugu but keeps no records — money in and out of one bag. She applies to a microfinance bank for a ₦2 million oven loan. The bank asks for statements of her income for the past year. She cannot produce any; the loan is refused, and a competitor with a simple ledger gets funded and doubles capacity.

The lesson: **records convert hustle into bankable evidence.** Accounting is not paperwork after the business — it is part of the business.`,
    },
    {
      kind: "PRACTICE",
      heading: "Practice questions",
      body: `1. Define accounting according to the American Accounting Association, and identify the three key processes in the definition.
2. State **four** reasons why a Nigerian trader who "keeps everything in her head" should keep accounting records.
3. Distinguish between bookkeeping and accounting.
4. Chief Okoro withdrew ₦50,000 from his supermarket's cash box to pay his daughter's school fees. His clerk recorded it as "school fees expense". Is this correct? Explain.`,
    },
    {
      kind: "SOLUTION",
      heading: "Solutions",
      body: `1. Accounting is *the process of identifying, measuring and communicating economic information to permit informed judgements and decisions by users of the information* (AAA, 1966). The three processes: **identifying**, **measuring**, **communicating**.
2. Any four: memory is unreliable; records support loan applications; FIRS requires evidence for tax; records reveal true profit; they expose theft/leakage; they support decisions on pricing and restocking.
3. Bookkeeping is the routine **recording** of transactions; accounting embraces recording **plus** classifying, summarising, interpreting and communicating results to users.
4. Incorrect. Under the **business entity concept** the owner is separate from the business. The withdrawal is **drawings** (a reduction of capital), not a business expense. Recording it as an expense would understate profit.`,
    },
    {
      kind: "KEY_POINTS",
      heading: "Key points (downloadable summary)",
      body: `- Accounting = **identifying + measuring + communicating** economic information for decisions (AAA, 1966).
- It exists for **stewardship, decision-making, legal compliance (CAMA 2020, FIRS)** and **raising finance**.
- **Pacioli (1494)** documented double entry; **ICAN (1965)**, **ANAN (1993)**, **FRCN (2011)**, **IFRS adoption (2012)** mark Nigeria's milestones.
- **Bookkeeping ⊂ Accounting.**
- Business entity concept: the business is separate from its owner — owner withdrawals are **drawings**.`,
    },
  ],
};

const historyEvolution: SeedLesson = {
  slug: "history-and-evolution-of-accounting",
  title: "History and Evolution of Accounting",
  summary:
    "From clay tablets to cloud software: how accounting evolved globally and in Nigeria — Pacioli, ICAN, ANAN, FRCN and the IFRS era.",
  estMinutes: 12,
  references: [
    { book: "igben1", chapter: "Chapter 1" },
    { book: "ican-fa", chapter: "Chapter 1" },
  ],
  sections: [
    {
      kind: "HISTORY",
      heading: "The global story",
      body: `| Era | Milestone |
| --- | --- |
| c. 3000 BC | Mesopotamian temple records of grain, cattle and taxes — the first known accounting |
| Middle Ages | Italian merchant cities (Venice, Genoa) develop credit trade needing better records |
| 1494 | **Luca Pacioli** publishes *Summa de Arithmetica* — first printed treatment of double entry |
| 1800s | Industrial revolution: companies, shareholders and the first professional accounting bodies (Scotland 1854) |
| 1900s | Statutory audits, standard-setting bodies, management accounting |
| 1973–2001 | IASC then **IASB** created — international standards (IAS, later IFRS) |
| 2000s+ | Computerised and cloud accounting; the accountant's work shifts from recording to analysis |`,
    },
    {
      kind: "EXPLANATION",
      heading: "The Nigerian timeline",
      body: `- **Pre-colonial era** — trade across the Sahara and the coast used tally and memory systems; formal ledgers arrived with European trading companies.
- **1965** — **ICAN** established by Act of Parliament No. 15; it remains Nigeria's premier professional body and examiner.
- **1993** — **ANAN** chartered by Decree 76 as a second professional body.
- **1990/2020** — Companies and Allied Matters Act (**CAMA**), re-enacted in 2020, requires every company to keep accounting records and prepare annual financial statements.
- **2011** — **Financial Reporting Council of Nigeria (FRCN)** replaces the NASB as the national standards regulator.
- **2012** — Nigeria adopts **IFRS** in phases, starting with listed and significant public interest entities; SMEs follow with *IFRS for SMEs*.

The direction of travel is constant: from *personal record-keeping* to *regulated, internationally comparable reporting*.`,
    },
    {
      kind: "EXAM_TIP",
      heading: "Examination tips",
      body: `- Dates that earn marks: **1494 (Pacioli), 1965 (ICAN), 1993 (ANAN), 2011 (FRCN), 2012 (Nigeria's IFRS adoption)**.
- "Trace the evolution/development of accounting" questions want a **chronological structure** — era, what changed, why it mattered. Three to five well-chosen milestones with explanation beat ten bare dates.`,
    },
    {
      kind: "PRACTICE",
      heading: "Practice questions",
      body: `1. Who is regarded as the father of modern accounting, and what was his contribution?
2. State the year and enabling law that established ICAN.
3. Give **two** effects of Nigeria's adoption of IFRS on Nigerian companies.`,
    },
    {
      kind: "SOLUTION",
      heading: "Solutions",
      body: `1. **Luca Pacioli** — his 1494 book *Summa de Arithmetica* contained the first published description of the double entry system.
2. ICAN was established in **1965** by the **Institute of Chartered Accountants of Nigeria Act No. 15 of 1965**.
3. Any two: Nigerian financial statements became comparable with those of companies worldwide; easier access to foreign investment/capital; a single high-quality set of standards replacing local SAS; increased disclosure requirements and reporting cost.`,
    },
    {
      kind: "KEY_POINTS",
      heading: "Key points",
      body: `- Accounting evolved wherever **trade outgrew memory**.
- **Pacioli 1494** — double entry documented, not invented; merchants used it before him.
- Nigeria: **ICAN 1965 → ANAN 1993 → FRCN 2011 → IFRS 2012**.
- CAMA 2020 makes record-keeping and annual financial statements a legal duty for companies.`,
    },
  ],
};

const usersOfInformation: SeedLesson = {
  slug: "users-of-accounting-information",
  title: "Users of Accounting Information",
  summary:
    "Who reads the accounts and what each user is looking for — owners, banks, FIRS, employees, customers and more.",
  estMinutes: 12,
  glossary: ["financial-statements"],
  references: [
    { book: "longe", chapter: "Chapter 1" },
    { standard: "Conceptual Framework", chapter: "Chapter 1" },
    { book: "ican-fa", chapter: "Chapter 1" },
  ],
  sections: [
    {
      kind: "EXPLANATION",
      heading: "Internal and external users",
      body: `Users divide into those **inside** the business and those **outside** it:

| User | Internal / External | What they want to know |
| --- | --- | --- |
| Owner(s) / shareholders | Internal (or external for companies) | Is my investment growing? Should I invest more or withdraw? |
| Management | Internal | Which products, prices and costs need action? |
| Employees & unions | Internal | Is the employer stable? Can it pay better wages? |
| Banks & lenders | External | Can this business repay a loan? |
| Suppliers/trade creditors | External | Should we sell to them on credit? |
| Customers | External | Will this supplier still exist to honour warranties and supply? |
| Government — **FIRS**, state IRS | External | What tax is correctly due? |
| Regulators — CAC, **CBN**, NDIC, SEC, FRCN | External | Is the entity complying with law and prudential rules? |
| Investors & analysts | External | Buy, hold or sell? |
| The public / host community | External | Jobs, environment, corporate responsibility |

The IFRS *Conceptual Framework* names **existing and potential investors, lenders and other creditors** as the primary users of general purpose financial reports.`,
    },
    {
      kind: "NIGERIAN_EXAMPLE",
      heading: "Nigerian example",
      body: `When **Access Bank** considers a working-capital facility for a rice mill in Kebbi, the credit officer reads the mill's financial statements (external user — lender). When the **FIRS** audits the same mill, it reworks the accounts to confirm companies income tax (external user — government). Meanwhile the mill's own manager uses monthly management accounts to decide whether paddy should be bought forward (internal user). Same records, three very different questions.`,
    },
    {
      kind: "EXAM_TIP",
      heading: "Examination tips",
      body: `- If the question says "state **five** users **and their information needs**", the marks are for the *pairing* — a user without their need scores half.
- Do not write "government" alone in Nigerian papers; name the agency (**FIRS** for tax, **CAC** for filings, **CBN/NDIC** for banks) — specificity earns marks.
- Remember the Conceptual Framework's **primary users** for ICAN/ACCA papers: investors, lenders, other creditors.`,
    },
    {
      kind: "COMMON_MISTAKE",
      heading: "Common mistakes",
      body: `1. Listing "manager" and "management" or "owner" and "shareholder" as if they were different users to pad a list — examiners notice.
2. Saying customers have no interest in accounts. They do: continuity of supply and warranty support.
3. Confusing *internal* and *external* classification for shareholders of a large company — they are **external** because they are not involved in day-to-day management.`,
    },
    {
      kind: "PRACTICE",
      heading: "Practice questions",
      body: `1. List five external users of accounting information and one information need of each.
2. Why are the information needs of a bank different from those of a shareholder?
3. According to the IFRS Conceptual Framework, who are the primary users of general purpose financial reports?`,
    },
    {
      kind: "SOLUTION",
      heading: "Solutions",
      body: `1. e.g. Bank — ability to repay loans; FIRS — correct tax due; supplier — creditworthiness for supplies on credit; investor — return and growth prospects; regulator (CAC/FRCN) — legal compliance.
2. A bank cares mainly about **liquidity and security** (can cash service the debt?), while a shareholder cares about **profitability and growth** (return on investment). Different decisions, different figures emphasised.
3. **Existing and potential investors, lenders and other creditors** — users who cannot demand information directly and rely on general purpose reports.`,
    },
    {
      kind: "KEY_POINTS",
      heading: "Key points",
      body: `- Users = **internal** (owner-manager, management, employees) and **external** (lenders, suppliers, customers, government, regulators, investors, public).
- Each user has a **specific decision** driving a specific information need.
- Conceptual Framework primary users: **investors, lenders, other creditors**.
- In Nigerian answers, name agencies: FIRS, CAC, CBN, NDIC, FRCN.`,
    },
  ],
};

const accountingEquation: SeedLesson = {
  slug: "the-accounting-equation",
  title: "The Accounting Equation",
  summary:
    "Assets = Capital + Liabilities — the equation every set of books obeys, with transaction-by-transaction proof.",
  estMinutes: 18,
  glossary: ["asset", "liability", "capital"],
  references: [
    { book: "wood1", chapter: "Chapter 1" },
    { book: "igben1", chapter: "Chapter 2" },
    { standard: "Conceptual Framework", chapter: "Chapter 4", note: "Definitions of the elements" },
  ],
  sections: [
    {
      kind: "DEFINITION",
      heading: "Definition",
      body: `The accounting equation states that at every moment:

> **Assets = Capital + Liabilities**

Everything the business *has* (assets) was financed either by the owner (capital) or by outsiders (liabilities). The two sides are two views of the same wealth — **resources** on the left, **who financed them** on the right — so they can never be unequal.`,
    },
    {
      kind: "WHY_IT_EXISTS",
      heading: "Why it exists",
      body: `The equation follows from the **business entity concept**: because the business is separate from its owner, whatever it holds must be owed *to someone* — to the owner (capital) or to third parties (liabilities). It is also the logical foundation of **double entry**: since the equation must stay balanced, every transaction must have two equal and opposite effects.`,
    },
    {
      kind: "EXPLANATION",
      heading: "How transactions affect the equation",
      body: `Every transaction does one of four things:

1. Increases an asset and increases capital or a liability (e.g. owner pays in cash; buy goods on credit).
2. Decreases an asset and decreases capital or a liability (e.g. pay a creditor; owner drawings).
3. Increases one asset and decreases another (e.g. buy equipment with cash).
4. Increases one liability and decreases another (e.g. take a bank loan to pay a supplier).

None of the four can unbalance the equation — that is the whole point.

Profit fits in through capital: **Capital (closing) = Capital (opening) + Profit − Drawings**, so the fuller form is *Assets = Capital + Profit − Drawings + Liabilities*.`,
    },
    {
      kind: "WORKED_EXAMPLE",
      heading: "Worked example — Bisi's tailoring business",
      body: `Bisi starts a tailoring business in Ibadan. Watch the equation after each transaction (₦'000):

| # | Transaction | Assets | = Capital | + Liabilities |
| --- | --- | --- | --- | --- |
| 1 | Bisi pays ₦800 into a business bank account | Bank 800 | 800 | 0 |
| 2 | Buys a sewing machine for ₦300 by transfer | Bank 500 + Machine 300 = 800 | 800 | 0 |
| 3 | Buys fabrics ₦200 **on credit** from Aswani market | 800 + Fabrics 200 = 1,000 | 800 | Creditor 200 |
| 4 | Pays the creditor ₦150 | Bank 350 + Machine 300 + Fabrics 200 = 850 | 800 | 50 |
| 5 | Takes ₦50 cash for personal use (drawings) | Bank 300 + others 500 = 800 | 750 | 50 |

After every line: **Assets = Capital + Liabilities**. Line 5 shows drawings reducing capital, not profit.`,
    },
    {
      kind: "NIGERIAN_EXAMPLE",
      heading: "Nigerian example",
      body: `Read any Nigerian company's statement of financial position — say **MTN Nigeria's** — and you are looking at the accounting equation formatted for publication: total assets on one side; equity plus liabilities exactly equal to it on the other. If they differ by one kobo, the statement is wrong.`,
    },
    {
      kind: "EXAM_TIP",
      heading: "Examination tips",
      body: `- WAEC/NECO love "complete the table" questions: given two of *assets, capital, liabilities*, compute the third. Rearrangements: **Capital = Assets − Liabilities**; **Liabilities = Assets − Capital**.
- Show the equation after **each** transaction when asked to demonstrate effects — a single final total earns little.
- Watch for **drawings** (reduce capital) vs **expenses** (reduce profit, hence capital) — different labels, both shrink the right side.`,
    },
    {
      kind: "COMMON_MISTAKE",
      heading: "Common mistakes",
      body: `1. Treating a credit purchase as if it reduces cash — it creates a **liability**; cash is untouched until payment.
2. Forgetting that buying one asset with another (machine for cash) leaves **total** assets unchanged.
3. Adding drawings to capital instead of subtracting.`,
    },
    {
      kind: "PRACTICE",
      heading: "Practice questions",
      body: `1. A business has assets of ₦2,450,000 and liabilities of ₦730,000. Calculate capital.
2. State the effect of each on the equation: (a) bought goods ₦90,000 on credit; (b) paid rent ₦40,000 by transfer; (c) owner brought in his personal car worth ₦1,500,000 for business use.
3. Opening capital ₦600,000; profit for the year ₦250,000; drawings ₦90,000. Find closing capital.`,
    },
    {
      kind: "SOLUTION",
      heading: "Solutions",
      body: `1. Capital = Assets − Liabilities = ₦2,450,000 − ₦730,000 = **₦1,720,000**.
2. (a) Assets +90,000 (inventory) and Liabilities +90,000 (creditor). (b) Assets −40,000 (bank) and Capital −40,000 (expense reduces profit/capital). (c) Assets +1,500,000 (motor vehicle) and Capital +1,500,000 (additional capital introduced).
3. Closing capital = 600,000 + 250,000 − 90,000 = **₦760,000**.`,
    },
    {
      kind: "KEY_POINTS",
      heading: "Key points",
      body: `- **Assets = Capital + Liabilities**, always.
- Rearrange freely: Capital = Assets − Liabilities.
- Every transaction has **two equal effects** — the seed of double entry.
- Closing capital = opening capital + profit − drawings (+ new capital introduced).`,
    },
  ],
};

const doubleEntryPrinciple: SeedLesson = {
  slug: "the-double-entry-principle",
  title: "The Double Entry Principle",
  summary:
    "Debit the receiver, credit the giver — mastering the rule behind every ledger, with journal entries and T-accounts in Naira.",
  estMinutes: 25,
  glossary: ["debit", "credit", "double-entry", "ledger"],
  references: [
    { book: "wood1", chapter: "Chapters 2–4" },
    { book: "igben1", chapter: "Chapter 3" },
    { book: "ican-fa", chapter: "Chapter 3" },
  ],
  sections: [
    {
      kind: "DEFINITION",
      heading: "Definition",
      body: `**Double entry** is the system in which every transaction is recorded in **two accounts** — as a **debit (Dr)** in one and an equal **credit (Cr)** in another — so that total debits always equal total credits.

It is the practical machinery of the *dual aspect concept*: every transaction has a giving side and a receiving side.`,
    },
    {
      kind: "WHY_IT_EXISTS",
      heading: "Why it exists",
      body: `- **Self-checking** — if total debits ≠ total credits, an error exists somewhere; the trial balance exposes it.
- **Completeness** — recording both sides captures the full effect (a cash sale changes *cash* AND *sales income*, not just one).
- **The accounting equation stays balanced** automatically — each entry adds equal amounts to both sides or shifts value within one side.

Single-entry records (like a bare cash notebook) can't do any of this, which is why they fail businesses that grow.`,
    },
    {
      kind: "HISTORY",
      heading: "History",
      body: `Venetian merchants used double entry through the 1400s; **Luca Pacioli** documented their method in 1494, including the rule that *"all entries have to be double entries — if you make one creditor you must make another debtor."* Five centuries later, every accounting package — from a church treasurer's Excel sheet in Ilorin to SAP at NNPC — still enforces exactly that rule.`,
    },
    {
      kind: "EXPLANATION",
      heading: "The rules of debit and credit",
      body: `Accounts belong to five families, and the mnemonic **DEAD CLIC** gives the rule:

> **D**ebit increases **E**xpenses, **A**ssets, **D**rawings — **C**redit increases **L**iabilities, **I**ncome, **C**apital.

| Account type | Increase | Decrease |
| --- | --- | --- |
| Expenses | Debit | Credit |
| Assets | Debit | Credit |
| Drawings | Debit | Credit |
| Liabilities | Credit | Debit |
| Income | Credit | Debit |
| Capital | Credit | Debit |

Procedure for any transaction:
1. Name the **two accounts** affected.
2. Classify each (asset? expense? income? …).
3. Decide which increases/decreases, then apply DEAD CLIC.`,
    },
    {
      kind: "WORKED_EXAMPLE",
      heading: "Worked example — journal and T-accounts",
      body: `**Bola's Phone Accessories, Computer Village, Lagos** — June transactions:

| Date | Transaction |
| --- | --- |
| Jun 1 | Bola starts the business with ₦500,000 cash paid into the bank |
| Jun 3 | Buys stock of phone accessories ₦200,000 by bank transfer |
| Jun 10 | Cash sales ₦150,000, banked immediately |
| Jun 15 | Pays shop rent ₦60,000 from bank |

**Journal entries:**

| Date | Account | Dr (₦) | Cr (₦) |
| --- | --- | --- | --- |
| Jun 1 | Bank | 500,000 | |
|  | &nbsp;&nbsp;Capital | | 500,000 |
| Jun 3 | Purchases | 200,000 | |
|  | &nbsp;&nbsp;Bank | | 200,000 |
| Jun 10 | Bank | 150,000 | |
|  | &nbsp;&nbsp;Sales | | 150,000 |
| Jun 15 | Rent expense | 60,000 | |
|  | &nbsp;&nbsp;Bank | | 60,000 |

**Bank account (T-account):**

| Dr | ₦ | Cr | ₦ |
| --- | --- | --- | --- |
| Capital | 500,000 | Purchases | 200,000 |
| Sales | 150,000 | Rent | 60,000 |
|  |  | **Balance c/d** | **390,000** |
| **Total** | **650,000** | **Total** | **650,000** |

Bank balance: **₦390,000 Dr** — an asset, as expected. Total debits across all accounts (650,000 + 200,000 + 60,000) equal total credits (500,000 + 260,000 + 150,000): the books balance.`,
    },
    {
      kind: "NIGERIAN_EXAMPLE",
      heading: "Nigerian example",
      body: `A POS agent in Kano gives a customer ₦20,000 cash and receives a ₦20,200 bank transfer (₦200 fee). Double entry sees it precisely: **Dr Bank 20,200** (asset up), **Cr Cash 20,000** (asset down), **Cr Commission income 200** (income up). Debits 20,200 = credits 20,200. Note this entry has three lines — "double" means *equal debits and credits*, not "exactly two lines".`,
    },
    {
      kind: "EXAM_TIP",
      heading: "Examination tips",
      body: `- Memorise **DEAD CLIC** and write it in rough work — it answers every "state the account to be debited and credited" question.
- In journal questions, always **debit first, credit indented**, and add a one-line narration if asked.
- Balancing T-accounts: bring down the balance (*balance b/d*) on the correct side — an asset balances **b/d on the debit side**.
- ICAN Foundation frequently tests *compound entries* (one debit, several credits or vice versa) — the POS example above is the pattern.`,
    },
    {
      kind: "COMMON_MISTAKE",
      heading: "Common mistakes",
      body: `1. **Reversing the entry** (crediting the receiver) — the classic. Slow down and classify the account first.
2. Thinking debit = good / credit = bad. They are directions, not judgements — a credit to Sales is excellent news.
3. Forgetting that **cash sales affect two accounts** (Bank/Cash and Sales) — never just one.
4. Confusing *Purchases* (goods for resale) with buying *assets* (equipment) — different accounts, both debits.`,
    },
    {
      kind: "INTERVIEW_QUESTION",
      heading: "Interview questions",
      body: `- *"Walk me through the double entry for a credit sale, then for the customer's later payment."* — Credit sale: Dr Trade receivables, Cr Sales. Payment: Dr Bank, Cr Trade receivables.
- *"Why do accountants still use double entry when software automates it?"* — The software **is** double entry; understanding it is how you detect miscodings, unbalanced imports and fraud.`,
    },
    {
      kind: "BUSINESS_SCENARIO",
      heading: "Real business scenario",
      body: `A fashion retailer in Surulere noticed bank balances falling despite "good sales". Her records were single-entry — sales written down, expenses "remembered". Reconstructing three months in double entry exposed ₦480,000 of unrecorded supplier debts and ₦150,000 of family withdrawals booked nowhere. The business wasn't unprofitable; it was **unrecorded**. She now runs a simple double entry cashbook and reviews a monthly trial balance.`,
    },
    {
      kind: "PRACTICE",
      heading: "Practice questions",
      body: `State the accounts to be debited and credited:

1. Started business with ₦1,000,000 in the bank.
2. Bought goods for resale ₦350,000 on credit from Musa Ltd.
3. Sold goods for ₦90,000 cash.
4. Paid Musa Ltd ₦200,000 by transfer.
5. Bought a display shelf (for use, not resale) ₦75,000 by transfer.
6. Owner took goods costing ₦15,000 for family use.`,
    },
    {
      kind: "SOLUTION",
      heading: "Solutions",
      body: `| # | Debit | Credit | Reason |
| --- | --- | --- | --- |
| 1 | Bank ₦1,000,000 | Capital ₦1,000,000 | Asset up; capital up |
| 2 | Purchases ₦350,000 | Musa Ltd (payable) ₦350,000 | Goods for resale; liability up |
| 3 | Cash ₦90,000 | Sales ₦90,000 | Asset up; income up |
| 4 | Musa Ltd ₦200,000 | Bank ₦200,000 | Liability down; asset down |
| 5 | Fixtures/Equipment ₦75,000 | Bank ₦75,000 | Non-current asset, **not** purchases |
| 6 | Drawings ₦15,000 | Purchases ₦15,000 | Goods withdrawn by owner at cost |`,
    },
    {
      kind: "KEY_POINTS",
      heading: "Key points",
      body: `- Every transaction: **equal Dr and Cr** — possibly across more than two lines.
- **DEAD CLIC**: Dr ↑ Expenses, Assets, Drawings; Cr ↑ Liabilities, Income, Capital.
- Classify the account **before** choosing the side.
- Assets balance b/d on the **debit** side; the trial balance later checks the whole system.
- Purchases = goods for resale only; equipment is an asset.`,
    },
  ],
};

// ── Curriculum tree ─────────────────────────────────────────────────────────

const CORE_TRACKS: Track[] = ["SECONDARY", "TERTIARY", "ICAN", "ANAN", "ATSWA", "ACCA"];

export const SUBJECTS: SeedSubject[] = [
  {
    slug: "financial-accounting",
    title: "Financial Accounting",
    description:
      "From first principles to complete financial statements — the foundation every accountant builds on.",
    iconKey: "book-open",
    modules: [
      {
        slug: "introduction-to-accounting",
        title: "Introduction to Accounting",
        description: "Meaning, history, evolution, and the schools of thought behind the craft.",
        tracks: CORE_TRACKS,
        lessons: [whatIsAccounting, historyEvolution, usersOfInformation],
      },
      {
        slug: "concepts-principles-conventions",
        title: "Concepts, Principles & Conventions",
        description: "Going concern, accruals, prudence, consistency — and why each rule exists.",
        tracks: CORE_TRACKS,
        lessons: [],
      },
      {
        slug: "double-entry",
        title: "Double Entry",
        description: "The debit-and-credit engine that powers every set of books ever kept.",
        tracks: CORE_TRACKS,
        lessons: [accountingEquation, doubleEntryPrinciple],
      },
      {
        slug: "journal-and-ledger",
        title: "Journal & Ledger",
        description: "Recording transactions the way a Lagos trading business actually would.",
        tracks: CORE_TRACKS,
        lessons: [],
      },
      {
        slug: "trial-balance-adjustments",
        title: "Trial Balance & Adjustments",
        description: "Balancing the books, then handling accruals, prepayments and depreciation.",
        tracks: CORE_TRACKS,
        lessons: [],
      },
      {
        slug: "financial-statements",
        title: "Financial Statements",
        description: "Profit or loss, financial position, and cash flow — built line by line.",
        tracks: CORE_TRACKS,
        lessons: [],
      },
      {
        slug: "partnership-accounts",
        title: "Partnership Accounts",
        description: "Capital, current accounts, profit sharing, admission and dissolution.",
        tracks: ["SECONDARY", "TERTIARY", "ICAN", "ANAN", "ATSWA", "ACCA"],
        lessons: [],
      },
      {
        slug: "company-accounts",
        title: "Company Accounts",
        description: "Shares, debentures and published accounts under CAMA 2020.",
        tracks: ["TERTIARY", "ICAN", "ANAN", "ATSWA", "ACCA"],
        lessons: [],
      },
    ],
  },
  {
    slug: "cost-management-accounting",
    title: "Cost & Management Accounting",
    description: "What things cost, and which decisions the numbers support.",
    iconKey: "calculator",
    modules: [
      {
        slug: "cost-accounting",
        title: "Cost Accounting",
        description: "Materials, labour, overheads, FIFO/LIFO, job and process costing.",
        tracks: ["TERTIARY", "ICAN", "ANAN", "ATSWA", "ACCA"],
        lessons: [],
      },
      {
        slug: "management-accounting",
        title: "Management Accounting",
        description: "Budgets, variances, CVP analysis and decisions managers actually face.",
        tracks: ["TERTIARY", "ICAN", "ANAN", "ACCA"],
        lessons: [],
      },
    ],
  },
  {
    slug: "auditing-assurance",
    title: "Auditing & Assurance",
    description: "Evidence, ethics and the ISA-based audit process.",
    iconKey: "search-check",
    modules: [
      {
        slug: "auditing",
        title: "Auditing & Assurance",
        description: "ISA-based audit process, evidence, ethics and the auditor's report.",
        tracks: ["TERTIARY", "ICAN", "ANAN", "ATSWA", "ACCA"],
        lessons: [],
      },
    ],
  },
  {
    slug: "taxation",
    title: "Taxation",
    description: "Nigerian personal and company tax, VAT and FIRS practice.",
    iconKey: "landmark",
    modules: [
      {
        slug: "taxation",
        title: "Taxation",
        description: "Nigerian personal and company tax, VAT and FIRS practice.",
        tracks: ["TERTIARY", "ICAN", "ANAN", "ATSWA"],
        lessons: [],
      },
    ],
  },
  {
    slug: "public-sector-accounting",
    title: "Public Sector Accounting",
    description: "Government accounting, IPSAS and public finance management.",
    iconKey: "building-2",
    modules: [
      {
        slug: "public-sector-accounting",
        title: "Public Sector Accounting",
        description: "Government accounting, IPSAS and public finance management.",
        tracks: ["TERTIARY", "ICAN", "ANAN", "ATSWA"],
        lessons: [],
      },
    ],
  },
  {
    slug: "ifrs-corporate-reporting",
    title: "IFRS & Corporate Reporting",
    description: "The international standards, one at a time, then complex group reporting.",
    iconKey: "globe",
    modules: [
      {
        slug: "ifrs",
        title: "IFRS & IAS Standards",
        description: "IAS 16, IAS 2, IFRS 15, IFRS 16 and friends — standard by standard.",
        tracks: ["TERTIARY", "ICAN", "ANAN", "ACCA"],
        lessons: [],
      },
      {
        slug: "advanced-accounting",
        title: "Advanced Accounting",
        description: "Consolidations, corporate reporting and complex transactions.",
        tracks: ["ICAN", "ANAN", "ACCA"],
        lessons: [],
      },
    ],
  },
  {
    slug: "professional-ethics",
    title: "Professional Ethics",
    description: "The IESBA code, ICAN/ANAN rules, and judgement in grey areas.",
    iconKey: "scale",
    modules: [
      {
        slug: "professional-ethics",
        title: "Professional Ethics",
        description: "The IESBA code, ICAN/ANAN rules, and judgement in grey areas.",
        tracks: ["ICAN", "ANAN", "ATSWA", "ACCA"],
        lessons: [],
      },
    ],
  },
];
