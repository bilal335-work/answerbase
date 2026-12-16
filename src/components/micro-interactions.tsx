"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { SearchIcon } from "@/components/icons";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  id?: string;
  disabled?: boolean;
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  id,
  disabled = false,
}: ToggleSwitchProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const prevCheckedRef = useRef(checked);
  const [squashDir, setSquashDir] = useState<"on" | "off" | null>(null);

  useEffect(() => {
    // Only animate after initial mount when checked actually changes.
    if (prevCheckedRef.current !== checked) {
      prevCheckedRef.current = checked;
      setSquashDir(checked ? "on" : "off");
    }
  }, [checked]);

  return (
    <label
      htmlFor={inputId}
      className="inline-flex items-center gap-2.5 text-[13px] text-[var(--ink-primary)] cursor-pointer select-none"
    >
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className="mi-toggle-track relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-[var(--border-strong)] p-0.5 peer-checked:bg-[var(--accent-cobalt)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent-cobalt)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--bg-tint)] peer-disabled:opacity-50"
      >
        <span
          className={`mi-toggle-knob-pos block h-4 w-4 ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        >
          <span
            className={`block h-full w-full rounded-full bg-white shadow-xs ${
              squashDir === "on"
                ? "mi-toggle-squash-on"
                : squashDir === "off"
                  ? "mi-toggle-squash-off"
                  : ""
            }`}
          />
        </span>
      </span>
      <span>{label}</span>
    </label>
  );
}

interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  disabled?: boolean;
  loading?: boolean;
  holdDurationMs?: number;
  label?: string;
  armedLabel?: string;
  loadingLabel?: string;
  ariaLabel?: string;
  className?: string;
}

export function HoldToConfirmButton({
  onConfirm,
  disabled = false,
  loading = false,
  holdDurationMs = 650,
  label = "Hold to delete",
  armedLabel = "Press again to delete",
  loadingLabel = "...",
  ariaLabel,
  className = "",
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const [keyboardArmed, setKeyboardArmed] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const cancelHold = useCallback(() => {
    clearHoldTimer();
    setHolding(false);
  }, [clearHoldTimer]);

  useEffect(() => {
    return () => {
      clearHoldTimer();
    };
  }, [clearHoldTimer]);

  useEffect(() => {
    if (disabled || loading) {
      cancelHold();
      setKeyboardArmed(false);
    }
  }, [disabled, loading, cancelHold]);

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (disabled || loading) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    setKeyboardArmed(false);
    clearHoldTimer();
    setHolding(true);

    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setHolding(false);
      onConfirm();
    }, holdDurationMs);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled || loading) return;

    if (e.key === "Escape") {
      cancelHold();
      setKeyboardArmed(false);
      return;
    }

    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (e.repeat) return;

    if (keyboardArmed) {
      setKeyboardArmed(false);
      onConfirm();
    } else {
      setKeyboardArmed(true);
    }
  }

  const displayLabel = loading
    ? loadingLabel
    : keyboardArmed
      ? armedLabel
      : label;

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      onPointerDown={handlePointerDown}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={handleKeyDown}
      onBlur={() => {
        cancelHold();
        setKeyboardArmed(false);
      }}
      onClick={(e) => {
        // Pointer clicks without a completed hold must never trigger delete.
        e.preventDefault();
      }}
      className={`relative inline-flex h-6 items-center justify-center overflow-hidden rounded-[5px] border px-2 text-xs font-medium whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-danger)] focus-visible:ring-offset-1 ${
        loading
          ? "border-[var(--status-danger)] bg-[var(--status-danger)] text-white opacity-75 cursor-wait"
          : keyboardArmed
            ? "border-[var(--status-danger)] bg-[var(--status-danger-tint)] text-[var(--status-danger)] font-semibold cursor-pointer"
            : "border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] text-[var(--status-danger)] cursor-pointer"
      } ${className}`}
    >
      <span className="relative z-10">{displayLabel}</span>
      <span
        aria-hidden="true"
        data-holding={holding ? "true" : "false"}
        style={
          holding && holdDurationMs !== 650
            ? { transitionDuration: `${holdDurationMs}ms` }
            : undefined
        }
        className="mi-hold-fill pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[var(--status-danger)] text-white"
      >
        {displayLabel}
      </span>
    </button>
  );
}

interface ExpandableSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  id?: string;
  className?: string;
}

export function ExpandableSearch({
  value,
  onChange,
  placeholder = "Filter entries...",
  label = "Filter entries",
  id,
  className = "",
}: ExpandableSearchProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasValue = value.length > 0;

  return (
    <div
      className={`mi-search-wrap group relative w-full transition-[width] ${
        hasValue ? "sm:w-72" : "sm:w-44 sm:focus-within:w-72"
      } ${className}`}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <SearchIcon
        className={`mi-search-icon pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 transition-transform ${
          hasValue
            ? "-translate-x-[3px] text-[var(--ink-secondary)]"
            : "text-[var(--ink-muted)] group-focus-within:-translate-x-[3px] group-focus-within:text-[var(--accent-cobalt)]"
        }`}
      />
      <input
        id={inputId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-8 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-cobalt)]/20"
      />
    </div>
  );
}

export interface FilterTabItem<T extends string = string> {
  value: T;
  label: string;
  count: number;
}

interface FilterTabsProps<T extends string = string> {
  items: readonly FilterTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

interface PillGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
  ready: boolean;
  animate: boolean;
  direction: "left" | "right" | "none";
}

export function FilterTabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel,
  className = "",
}: FilterTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const hasMountedRef = useRef(false);
  const prevValueRef = useRef<T>(value);
  const prevRectRef = useRef<{ left: number; width: number } | null>(null);

  const [pill, setPill] = useState<PillGeometry>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
    animate: false,
    direction: "none",
  });

  const itemsKey = items
    .map((item) => `${item.value}:${item.label}:${item.count}`)
    .join("|");

  const measure = useCallback(
    (allowAnimate: boolean) => {
      const btn = buttonRefs.current.get(value);
      if (!btn) {
        setPill((prev) => (prev.ready ? { ...prev, ready: false } : prev));
        return;
      }

      const left = btn.offsetLeft;
      const top = btn.offsetTop;
      const width = btn.offsetWidth;
      const height = btn.offsetHeight;

      const selectionChanged = prevValueRef.current !== value;
      let direction: "left" | "right" | "none" = "none";

      if (hasMountedRef.current && allowAnimate && selectionChanged && prevRectRef.current) {
        if (left > prevRectRef.current.left) {
          direction = "right";
        } else if (left < prevRectRef.current.left) {
          direction = "left";
        }
      }

      const animate = hasMountedRef.current && allowAnimate;
      hasMountedRef.current = true;
      prevValueRef.current = value;
      prevRectRef.current = { left, width };

      setPill((prev) => {
        if (
          prev.ready &&
          prev.left === left &&
          prev.top === top &&
          prev.width === width &&
          prev.height === height
        ) {
          return prev;
        }
        return {
          left,
          top,
          width,
          height,
          ready: true,
          animate,
          direction,
        };
      });
    },
    [value]
  );

  useIsomorphicLayoutEffect(() => {
    measure(true);
  }, [measure, itemsKey]);

  useEffect(() => {
    const container = containerRef.current;
    const handleResize = () => measure(false);

    window.addEventListener("resize", handleResize);

    let observer: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleResize);
      observer.observe(container);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [measure]);

  const pillStyle: React.CSSProperties = {
    left: pill.left,
    top: pill.top,
    width: pill.width,
    height: pill.height,
    ...(pill.animate
      ? pill.direction === "right"
        ? {
            transitionDuration: "280ms, 200ms, 220ms, 220ms",
            transitionDelay: "50ms, 0ms, 0ms, 0ms",
          }
        : pill.direction === "left"
          ? {
              transitionDuration: "200ms, 280ms, 220ms, 220ms",
              transitionDelay: "0ms, 50ms, 0ms, 0ms",
            }
          : {
              transitionDuration: "200ms",
              transitionDelay: "0ms",
            }
      : { transition: "none" }),
  };

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={ariaLabel}
      className={`relative inline-flex flex-wrap items-center overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] [&>button+button]:border-l [&>button+button]:border-[var(--border-hairline)] ${className}`}
    >
      {pill.ready ? (
        <span
          aria-hidden="true"
          style={pillStyle}
          className="mi-tab-pill pointer-events-none absolute z-0 bg-[var(--ink-primary)]"
        />
      ) : null}

      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              if (el) {
                buttonRefs.current.set(item.value, el);
              } else {
                buttonRefs.current.delete(item.value);
              }
            }}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(item.value)}
            className={`mi-tab-button relative z-10 h-8 px-3 text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cobalt)] focus-visible:ring-inset ${
              isActive
                ? `${pill.ready ? "" : "bg-[var(--ink-primary)] "}font-semibold text-white`
                : "font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-tint)] hover:text-[var(--ink-primary)]"
            }`}
          >
            {item.label}{" "}
            <span className="ml-1 font-mono text-[11px] tabular-nums opacity-75">
              {item.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface ProgressButtonProps {
  type?: "button" | "submit" | "reset";
  busy: boolean;
  disabled?: boolean;
  idleLabel: string;
  busyLabel: string;
  className?: string;
  onClick?: () => void;
}

export function ProgressButton({
  type = "button",
  busy,
  disabled = false,
  idleLabel,
  busyLabel,
  className = "",
  onClick,
}: ProgressButtonProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!busy) {
      setProgress(0);
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      setProgress(68);
    });

    // Creep asymptotically toward 88 percent while waiting, never claiming 100.
    const intervalId = window.setInterval(() => {
      setProgress((prev) => Math.min(88, prev + (88 - prev) * 0.22));
    }, 350);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearInterval(intervalId);
    };
  }, [busy]);

  return (
    <button
      type={type}
      disabled={busy || disabled}
      aria-busy={busy}
      onClick={onClick}
      className={`relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cobalt)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] ${
        busy ? "cursor-wait" : "disabled:opacity-60 cursor-pointer"
      } ${className}`}
    >
      {busy ? (
        <span
          aria-hidden="true"
          className="mi-progress-fill pointer-events-none absolute inset-y-0 left-0 bg-white/25"
          style={{ width: `${progress}%` }}
        />
      ) : null}
      <span className="relative z-10">{busy ? busyLabel : idleLabel}</span>
    </button>
  );
}
