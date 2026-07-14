import Link from "next/link";

const FOOTER_COLUMNS: { heading: string; links: { href: string; label: string }[] }[] = [
  {
    heading: "Learn",
    links: [
      { href: "/courses", label: "Courses" },
      { href: "/glossary", label: "Glossary" },
      { href: "/practice", label: "Practice Questions" },
      { href: "/practice", label: "Mock Exams" },
      { href: "/flashcards", label: "Flashcards" },
    ],
  },
  {
    heading: "Exam Tracks",
    links: [
      { href: "/courses?track=secondary", label: "WAEC / NECO" },
      { href: "/courses?track=ican", label: "ICAN" },
      { href: "/courses?track=anan", label: "ANAN" },
      { href: "/courses?track=atswa", label: "ATSWA" },
      { href: "/courses?track=acca", label: "ACCA" },
    ],
  },
  {
    heading: "Platform",
    links: [
      { href: "/tutor", label: "AI Tutor" },
      { href: "/search", label: "Search" },
      { href: "/resources", label: "Resources" },
      { href: "/blog", label: "Blog" },
      { href: "/about", label: "About" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="max-w-xs">
          <p className="font-semibold">Accounting Scholar Nigeria</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Accounting from beginner to professional — Nigerian curriculum,
            international standards, and every lesson backed by cited sources.
          </p>
        </div>
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.heading}>
            <p className="text-sm font-semibold">{col.heading}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Accounting Scholar Nigeria. Built for students, by educators.
      </div>
    </footer>
  );
}
