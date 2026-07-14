import Link from "next/link";
import type { Metadata } from "next";
import { BookOpenCheck, LayoutDashboard, Library, Users } from "lucide-react";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Accounting Scholar" },
  robots: { index: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // EDITORs and ADMINs may enter; individual actions re-check as needed.
  const user = await requireRole("EDITOR", "/admin");

  const nav = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/lessons", label: "Lessons", icon: Library },
    ...(user.role === "ADMIN"
      ? [{ href: "/admin/users", label: "Users", icon: Users }]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="border-b border-border bg-card lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 p-4">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpenCheck className="size-4.5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Admin Panel</p>
            <p className="text-xs text-muted-foreground">
              {user.name ?? user.email} · {user.role}
            </p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:mt-4"
          >
            ← Back to site
          </Link>
        </nav>
      </aside>
      <main className="flex-1 px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
