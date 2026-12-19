import type { Metadata, Viewport } from "next";
import { Geist_Mono, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-schibsted",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Answerbase | Help centres quoted straight from your docs",
    template: "%s | Answerbase",
  },
  description:
    "Publish help articles and FAQs, answer visitor questions strictly from those sources with inline citations, and route uncovered questions to your team inbox.",
  applicationName: "Answerbase",
  openGraph: {
    type: "website",
    title: "Answerbase | Help centres quoted straight from your docs",
    description:
      "Publish help articles and FAQs, answer visitor questions strictly from those sources with inline citations, and route uncovered questions to your team inbox.",
    siteName: "Answerbase",
  },
  twitter: {
    card: "summary_large_image",
    title: "Answerbase | Help centres quoted straight from your docs",
    description:
      "Grounded help centres with inline source citations and a human handoff inbox for small SaaS teams.",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${schibsted.variable} ${geistMono.variable} dark`}
    >
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:border focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:text-[13px] focus:font-medium focus:text-[var(--ink-primary)]"
        >
          Skip to content
        </a>
        <div id="main-content">{children}</div>
      </body>
    </html>
  );
}
