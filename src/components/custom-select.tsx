"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
  direction?: "down" | "up";
  align?: "left" | "right";
  variant?: "default" | "ghost";
}

export function CustomSelect<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  direction = "down",
  align = "left",
  variant = "default",
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const selected = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={
          variant === "ghost"
            ? `flex h-8 items-center justify-between gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium text-[#d4d4d8] outline-none focus-visible:outline-none transition-colors duration-200 hover:bg-white/[0.06] hover:text-white cursor-pointer ${
                open ? "bg-white/[0.08] text-white" : ""
              }`
            : `flex h-8 w-full min-w-[116px] items-center justify-between gap-2.5 rounded-lg border px-3 text-xs font-medium text-white outline-none focus-visible:outline-none transition-colors duration-[300ms] ease-in-out cursor-pointer ${
                open
                  ? "border-[#1488fc] bg-[#202026]"
                  : "border-white/[0.08] bg-[#18181c] hover:border-white/20 hover:bg-[#1e1e24]"
              }`
        }
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#a1a1aa] transition-transform duration-200 ${
            open ? "rotate-180 text-white" : ""
          }`}
        />
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute z-40 min-w-[148px] rounded-xl border border-white/10 bg-[#18181c] p-1.5 shadow-2xl ${
            direction === "up" ? "bottom-10" : "top-10"
          } ${align === "right" ? "right-0" : "left-0"}`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors duration-200 cursor-pointer ${
                    active
                      ? "bg-[#1488fc]/20 font-medium text-white"
                      : "text-[#d4d4d8] hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#4bc8f7]" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

interface CategoryComboboxProps {
  value: string;
  categories: string[];
  onChange: (value: string) => void;
  ariaLabel?: string;
}

export function CategoryCombobox({
  value,
  categories,
  onChange,
  ariaLabel = "Category",
}: CategoryComboboxProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const filtered = categories.filter((c) =>
    c.toLowerCase().includes(value.trim().toLowerCase())
  );

  return (
    <div ref={rootRef} className="relative">
      <div className="relative">
        <input
          type="text"
          required
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder="Category"
          aria-label={ariaLabel}
          className={`h-8 w-52 rounded-lg border pl-3 pr-8 text-xs text-white placeholder:text-[#71717a] outline-none focus-visible:outline-none transition-colors duration-[300ms] ease-in-out ${
            open
              ? "border-[#1488fc] bg-[#202026]"
              : "border-white/[0.08] bg-[#18181c] hover:border-white/20"
          }`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Toggle categories"
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#a1a1aa] hover:text-white cursor-pointer"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              open ? "rotate-180 text-white" : ""
            }`}
          />
        </button>
      </div>

      {open && (filtered.length > 0 || value.trim().length > 0) ? (
        <ul className="no-scrollbar absolute left-0 top-10 z-40 max-h-56 w-60 overflow-y-auto rounded-xl border border-white/10 bg-[#18181c] p-1.5 shadow-2xl">
          {filtered.map((cat) => {
            const active = cat === value;
            return (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(cat);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors duration-200 cursor-pointer ${
                    active
                      ? "bg-[#1488fc]/20 font-medium text-white"
                      : "text-[#d4d4d8] hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  {active ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#4bc8f7]" />
                  ) : null}
                </button>
              </li>
            );
          })}
          {value.trim() && !categories.some((c) => c.toLowerCase() === value.trim().toLowerCase()) ? (
            <li className={filtered.length > 0 ? "mt-1 border-t border-white/[0.08] pt-1" : ""}>
              <button
                type="button"
                onClick={() => {
                  onChange(value.trim());
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#4bc8f7] hover:bg-[#1488fc]/15 cursor-pointer"
              >
                <span className="truncate">Use &ldquo;{value.trim()}&rdquo;</span>
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
