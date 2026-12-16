import React from "react";
import Link from "next/link";

interface LogoMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Geometric open reference book whose angled pages form the letter A,
 * bisected by a green spine rule and bridged by a highlighter citation bar.
 */
export function LogoMark({ className = "h-5 w-5", inverted = false }: LogoMarkProps) {
  const strokeInk = inverted ? "#FCFDF9" : "#161B17";
  const strokeSpine = inverted ? "#8CC7AE" : "#164B38";
  const strokeHighlight = "#F2D34F";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 3.5L3.5 19.5H9.5L12 13.5L14.5 19.5H20.5L12 3.5Z"
        stroke={strokeInk}
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <path
        d="M12 3.5V13.5"
        stroke={strokeSpine}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path
        d="M7.5 15.25H16.5"
        stroke={strokeHighlight}
        strokeWidth={2.5}
        strokeLinecap="square"
      />
      <path
        d="M7.5 15.25H16.5"
        stroke={strokeSpine}
        strokeWidth={0.75}
        strokeLinecap="square"
      />
    </svg>
  );
}

interface LogoProps {
  href?: string;
  label?: string;
  sublabel?: string;
  size?: "sm" | "md";
  inverted?: boolean;
}

export function Logo({
  href = "/",
  label = "Answerbase",
  sublabel,
  size = "md",
  inverted = false,
}: LogoProps) {
  const markSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const textClass =
    size === "sm"
      ? "text-[14px] font-semibold tracking-[-0.02em]"
      : "text-[16px] font-semibold tracking-[-0.025em]";

  const content = (
    <span className="inline-flex items-center gap-2">
      <LogoMark className={markSize} inverted={inverted} />
      <span
        className={`${textClass} ${
          inverted ? "text-[var(--ink-inverse)]" : "text-[var(--ink-primary)]"
        }`}
      >
        {label}
      </span>
      {sublabel ? (
        <span
          className={`manual-eyebrow hidden border-l pl-2 whitespace-nowrap sm:inline-block text-[10px] uppercase tracking-[0.08em] ${
            inverted
              ? "border-white/25 text-white/75"
              : "border-[var(--border-strong)] text-[var(--ink-secondary)]"
          }`}
        >
          {sublabel}
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-[2px]"
    >
      {content}
    </Link>
  );
}
