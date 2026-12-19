"use client";

import { LogoMark } from "@/components/logo";

export function AuthTransitionLoader() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-6 bg-[#09090b]"
    >
      <LogoMark tone="dark" className="h-9 w-9" />
      <div className="relative h-[2.5px] w-36 overflow-hidden rounded-full bg-white/10">
        <div className="ab-entry-bar absolute inset-y-0 left-0 w-1/2 rounded-full bg-[#1488fc]" />
      </div>
    </div>
  );
}
