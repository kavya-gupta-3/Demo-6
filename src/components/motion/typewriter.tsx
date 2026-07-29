"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-environment";

/**
 * Word-by-word transcript reveal for the avatar's response.
 *
 * Character-by-character typing is the obvious choice and the wrong one: at
 * a readable speed a 200-character line takes six seconds, and the text
 * reflows on almost every tick as words wrap. Revealing whole words is both
 * faster to read and layout-stable, because the line breaks are decided once.
 *
 * The full string is always in the DOM (`sr-only`) so assistive tech reads a
 * complete sentence rather than a stuttering one.
 */
export function Typewriter({
  text,
  /** Change this to restart the reveal — usually the selected industry id. */
  replayKey,
  speed = 42,
  startDelay = 220,
  className,
  onStateChange,
}: {
  text: string;
  replayKey: string | number;
  /** Milliseconds per word. */
  speed?: number;
  startDelay?: number;
  className?: string;
  /** Fires `true` while revealing, `false` when finished — drives the
   *  avatar's speaking indicator. */
  onStateChange?: (speaking: boolean) => void;
}) {
  const words = React.useMemo(() => text.split(" "), [text]);
  const [count, setCount] = React.useState(0);
  const reduced = usePrefersReducedMotion();

  // Held in a ref so the interval effect does not re-run when the parent
  // passes a new inline callback on every render.
  const notify = React.useRef(onStateChange);
  React.useEffect(() => {
    notify.current = onStateChange;
  });

  React.useEffect(() => {
    if (reduced) {
      setCount(words.length);
      notify.current?.(false);
      return;
    }

    setCount(0);
    notify.current?.(true);

    let index = 0;
    let interval = 0;

    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        index += 1;
        setCount(index);
        if (index >= words.length) {
          window.clearInterval(interval);
          notify.current?.(false);
        }
      }, speed);
    }, startDelay);

    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [replayKey, words, speed, startDelay, reduced]);

  const done = count >= words.length;

  return (
    <span className={cn("relative", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, index) => (
          <span
            key={`${replayKey}-${index}`}
            className="transition-[opacity,filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              opacity: index < count ? 1 : 0,
              filter: index < count ? "blur(0)" : "blur(4px)",
            }}
          >
            {word}{" "}
          </span>
        ))}
        {/* Caret rides the last revealed word and retires once the line lands. */}
        <span
          className={cn(
            "bg-[var(--ind)] ml-0.5 inline-block h-[0.95em] w-[2px] translate-y-[0.12em] rounded-full",
            done ? "opacity-0" : "opacity-100",
          )}
          style={{ animation: done ? undefined : "caret 1s steps(1) infinite" }}
        />
        <style>{`@keyframes caret{0%,49%{opacity:1}50%,100%{opacity:.15}}`}</style>
      </span>
    </span>
  );
}
