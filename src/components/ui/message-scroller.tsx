"use client";

import * as React from "react";
import { ArrowDownIcon } from "lucide-react";

function cn(...classes: Array<string | undefined | null | false>) {
  return classes.filter(Boolean).join(" ");
}

interface MessageScrollerContextValue {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  isAtEnd: boolean;
  isAtStart: boolean;
  isScrollable: boolean;
  scrollToEnd: (behavior?: ScrollBehavior) => void;
  scrollToStart: (behavior?: ScrollBehavior) => void;
  autoScroll: boolean;
  defaultScrollPosition: "start" | "end";
}

const MessageScrollerContext =
  React.createContext<MessageScrollerContextValue | null>(null);

function useMessageScroller() {
  const ctx = React.useContext(MessageScrollerContext);
  if (!ctx) {
    throw new Error(
      "useMessageScroller must be used inside <MessageScrollerProvider>."
    );
  }
  return ctx;
}

function useMessageScrollerScrollable() {
  return useMessageScroller().isScrollable;
}

function useMessageScrollerVisibility() {
  const { isAtEnd, isAtStart } = useMessageScroller();
  return { isAtEnd, isAtStart };
}

interface MessageScrollerProviderProps {
  children: React.ReactNode;
  autoScroll?: boolean;
  defaultScrollPosition?: "start" | "end";
}

function MessageScrollerProvider({
  children,
  autoScroll = true,
  defaultScrollPosition = "end",
}: MessageScrollerProviderProps) {
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const [isAtEnd, setIsAtEnd] = React.useState(true);
  const [isAtStart, setIsAtStart] = React.useState(true);
  const [isScrollable, setIsScrollable] = React.useState(false);

  const updateScrollState = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    setIsScrollable(maxScroll > 8);
    setIsAtStart(el.scrollTop <= 8);
    setIsAtEnd(maxScroll - el.scrollTop <= 36);
  }, []);

  const scrollToEnd = React.useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const scrollToStart = React.useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const el = viewportRef.current;
      if (!el) return;
      el.scrollTo({ top: 0, behavior });
    },
    []
  );

  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    if (defaultScrollPosition === "end") {
      el.scrollTop = el.scrollHeight;
    }
    updateScrollState();

    const onScroll = () => updateScrollState();
    el.addEventListener("scroll", onScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState();
    });
    resizeObserver.observe(el);
    if (el.firstElementChild) {
      resizeObserver.observe(el.firstElementChild);
    }

    return () => {
      el.removeEventListener("scroll", onScroll);
      resizeObserver.disconnect();
    };
  }, [defaultScrollPosition, updateScrollState]);

  const value = React.useMemo(
    () => ({
      viewportRef,
      isAtEnd,
      isAtStart,
      isScrollable,
      scrollToEnd,
      scrollToStart,
      autoScroll,
      defaultScrollPosition,
    }),
    [
      isAtEnd,
      isAtStart,
      isScrollable,
      scrollToEnd,
      scrollToStart,
      autoScroll,
      defaultScrollPosition,
    ]
  );

  return (
    <MessageScrollerContext.Provider value={value}>
      {children}
    </MessageScrollerContext.Provider>
  );
}

function MessageScroller({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="message-scroller"
      className={cn(
        "group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden",
        className
      )}
      {...props}
    />
  );
}

function MessageScrollerViewport({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { viewportRef } = useMessageScroller();
  return (
    <div
      ref={viewportRef}
      data-slot="message-scroller-viewport"
      className={cn(
        "no-scrollbar size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain",
        className
      )}
      {...props}
    />
  );
}

function MessageScrollerContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { autoScroll, isAtEnd, scrollToEnd } = useMessageScroller();
  const prevCountRef = React.useRef(React.Children.count(children));

  React.useEffect(() => {
    const count = React.Children.count(children);
    if (count > prevCountRef.current && autoScroll && isAtEnd) {
      requestAnimationFrame(() => scrollToEnd("smooth"));
    }
    prevCountRef.current = count;
  }, [children, autoScroll, isAtEnd, scrollToEnd]);

  return (
    <div
      data-slot="message-scroller-content"
      className={cn("flex h-max min-h-full flex-col", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface MessageScrollerItemProps extends React.HTMLAttributes<HTMLDivElement> {
  messageId?: string;
  scrollAnchor?: boolean;
}

function MessageScrollerItem({
  className,
  messageId,
  scrollAnchor = false,
  ...props
}: MessageScrollerItemProps) {
  return (
    <div
      data-slot="message-scroller-item"
      data-message-id={messageId}
      data-scroll-anchor={scrollAnchor ? "true" : undefined}
      className={cn("min-w-0 shrink-0", className)}
      {...props}
    />
  );
}

interface MessageScrollerButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  direction?: "start" | "end";
}

function MessageScrollerButton({
  direction = "end",
  className,
  children,
  onClick,
  ...props
}: MessageScrollerButtonProps) {
  const { isAtEnd, isAtStart, isScrollable, scrollToEnd, scrollToStart } =
    useMessageScroller();
  const active =
    isScrollable && (direction === "end" ? !isAtEnd : !isAtStart);

  return (
    <button
      type="button"
      data-slot="message-scroller-button"
      data-direction={direction}
      data-active={active ? "true" : "false"}
      aria-label={direction === "end" ? "Scroll to end" : "Scroll to start"}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          if (direction === "end") scrollToEnd("smooth");
          else scrollToStart("smooth");
        }
      }}
      className={cn(
        "absolute left-1/2 -translate-x-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#18181c] text-white shadow-xl transition-[transform,opacity] duration-200 hover:bg-[#222228] cursor-pointer",
        direction === "end" ? "bottom-4" : "top-4",
        active
          ? "translate-y-0 scale-100 opacity-100"
          : direction === "end"
            ? "pointer-events-none translate-y-2 scale-95 opacity-0"
            : "pointer-events-none -translate-y-2 scale-95 opacity-0",
        className
      )}
      {...props}
    >
      {children ?? (
        <ArrowDownIcon
          className={cn("h-4 w-4", direction === "start" && "rotate-180")}
        />
      )}
    </button>
  );
}

export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
};
export default MessageScroller;
