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
        {children}
      </body>
    </html>
  );
}
