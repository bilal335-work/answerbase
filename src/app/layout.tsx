import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Answerbase | Grounded Help Centres for Small SaaS Teams",
  description:
    "Add your help docs and FAQs, answer customer questions strictly from those sources with citations, and hand off anything uncovered to your team.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] antialiased">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:text-[13px] focus:font-medium">Skip to content</a>
        <div id="main-content">{children}</div>
      </body>
    </html>
  );
}
