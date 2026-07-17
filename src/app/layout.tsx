import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Accounting Scholar Nigeria — Learn Accounting from Beginner to Professional",
    template: "%s · Accounting Scholar Nigeria",
  },
  description:
    "Accounting explained in the simplest language — Nigerian curriculum (WAEC, ICAN, ANAN, ATSWA) plus IFRS, IAS and ACCA. Lessons, practice questions, mock exams and an AI tutor that cites its sources.",
  keywords: [
    "accounting",
    "Nigeria",
    "ICAN",
    "ANAN",
    "ATSWA",
    "ACCA",
    "WAEC financial accounting",
    "IFRS",
    "double entry",
  ],
};

/** Applies the saved (or system) theme before first paint to prevent flash. */
const themeInitScript = `
try {
  var t = localStorage.getItem("theme");
  if (t === "dark" || (!t && matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
} catch (_) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
      </body>
    </html>
  );
}
