import React from "react";
import Link from "next/link";

interface LogoMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Geometric open book whose two angled pages form the letter A,
 * bisected by a spine rule and bridged by a cobalt citation bar.
 */
export function LogoMark({ className = "h-5 w-5", inverted = false }: LogoMarkProps) {
  const strokeInk = inverted ? "#FFFFFF" : "#101418";
  const strokeCobalt = inverted ? "#60A5FA" : "#1D4ED8";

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
        stroke={strokeInk}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path
        d="M7.5 15.25H16.5"
        stroke={strokeCobalt}
        strokeWidth={2}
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
          inverted ? "text-white" : "text-[var(--ink-primary)]"
        }`}
      >
        {label}
      </span>
      {sublabel ? (
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.06em] ${
            inverted ? "text-white/60" : "text-[var(--ink-muted)]"
          }`}
        >
          {sublabel}
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
