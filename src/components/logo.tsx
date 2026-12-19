import React from "react";
import Link from "next/link";

interface LogoMarkProps {
  className?: string;
  tone?: "dark" | "light";
}

/**
 * Open book whose angled pages form the letter A,
 * bisected by an electric-blue spine rule and bridged by a citation highlight bar.
 */
export function LogoMark({ className = "h-5 w-5", tone = "dark" }: LogoMarkProps) {
  const stroke = tone === "light" ? "#09090b" : "#FFFFFF";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 3.5L3.5 19.5H9.5L12 13.5L14.5 19.5H20.5L12 3.5Z"
        stroke={stroke}
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <path
        d="M12 3.5V13.5"
        stroke={stroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <path
        d="M7.5 15.25H16.5"
        stroke={stroke}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </svg>
  );
}

interface LogoProps {
  href?: string;
  label?: string;
  sublabel?: string;
  size?: "sm" | "md";
  tone?: "dark" | "light";
  compact?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}

export function Logo({
  href = "/",
  label = "Answerbase",
  sublabel,
  size = "md",
  tone = "dark",
  compact = false,
  onClick,
}: LogoProps) {
  const markSize = size === "sm" ? "h-[18px] w-[18px]" : "h-5 w-5";
  const textClass =
    size === "sm"
      ? "text-[15px] font-semibold tracking-[-0.02em]"
      : "text-[17px] font-semibold tracking-[-0.025em]";

  const content = (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={`${markSize} shrink-0 transition-transform duration-[450ms] ease-in-out group-hover/logo:scale-105`} tone={tone} />
      {!compact ? (
        <span
          className={`${textClass} ${
            tone === "light" ? "text-[#101012]" : "text-[var(--ink-primary)]"
          }`}
        >
          {label}
        </span>
      ) : null}
      {!compact && sublabel ? (
        <span
          className={`hidden border-l pl-2.5 whitespace-nowrap text-xs sm:inline-block ${
            tone === "light"
              ? "border-black/15 text-black/60"
              : "border-[var(--border-strong)] text-[var(--ink-muted)]"
          }`}
        >
          {sublabel}
        </span>
      ) : null}
    </span>
  );

  if (!href) {
    return (
      <span className="group/logo inline-flex items-center" onClick={onClick}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className="group/logo inline-flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
    >
      {content}
    </Link>
  );
}
