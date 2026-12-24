"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { span, useProgress } from "@/hooks/useProgress";
import styles from "./Chapter.module.css";
import { PACE, type Turn } from "./turns";

/** When chapters are laid out as a plain page instead of pinned stages. Chapter.module.css and the sections use the same list. */
export const FLAT = "(prefers-reduced-motion: reduce), (max-height: 479px)";

type Props = {
  /** The ground of this chapter; agp.css sets the text, line and button colours that go with it. */
  ground: "white" | "mint" | "plum" | "plum-deep" | "plum-black";
  /** The shape this chapter opens through, on top of the pinned end of the chapter before it. */
  turn: Turn;
  /** data-door of the thing on the previous stage that the shape grows out of. */
  door?: string;
  /** Screens of scrolling the stage stays pinned: the first is the turn in, the last is the next chapter turning in over it. */
  screens: number;
  /** The end of the page: nothing covers it, so it does not pull back. */
  last?: boolean;
  /** Where to scroll to when something inside gets keyboard focus while the chapter is closed; later than 1 if it still has to come in. */
  rest?: number;
  /** s = screens scrolled since this chapter started to open, 0..screens. Not called when the page is flat. */
  onScroll?: (s: number) => void;
  labelledBy?: string;
  children: ReactNode;
};

function doorRect(name?: string) {
  if (!name) return null;
  const all = [...document.querySelectorAll(`[data-door="${name}"]`)].map((el) => el.getBoundingClientRect());
  return all.reverse().find((r) => r.width > 0) ?? null;
}

/** A pinned stage. The next chapter opens on top of its last screen, so every colour change is a moment, not a seam. */
export function Chapter({ ground, turn, door, screens, last, rest = 1, onScroll, labelledBy, children }: Props) {
  const wrap = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useProgress(wrap, "pin", (p) => {
    const st = stage.current;
    if (!wrap.current || !st || !frame.current || matchMedia(FLAT).matches) return;
    const s = (p * Math.max(0, wrap.current.offsetHeight - innerHeight)) / (innerHeight * PACE);
    // Done before the stage is released, so a fast flick never leaves a half-open chapter
    const t = Math.min(1, s / 0.85);
    if (t <= 0) st.style.clipPath = "inset(50%)"; // nothing to see or to click yet
    else if (t < 1) {
      const next = turn(t, st.offsetWidth, st.offsetHeight, doorRect(door));
      st.style.clipPath = next.clip;
      st.style.opacity = String(next.opacity ?? 1);
      frame.current.style.opacity = String(next.ink ?? 1);
    } else if (st.style.clipPath !== "none") {
      st.style.clipPath = "none";
      st.style.opacity = frame.current.style.opacity = "1";
    }
    st.querySelector<HTMLElement>("[data-flap]")?.style.setProperty("--t", t.toFixed(4));
    if (!last) frame.current.style.transform = `scale(${(1 - 0.07 * span(s, screens - 1, screens)).toFixed(4)})`;
    onScroll?.(s);
  });

  return (
    <section
      ref={wrap}
      className={styles.chapter}
      data-ground={ground}
      style={{ "--screens": screens } as CSSProperties}
      aria-labelledby={labelledBy}
      onFocus={(e) => {
        // Tabbing into a chapter that is still closed, or already covered, brings it into view
        if (!wrap.current || matchMedia(FLAT).matches || !e.target.matches(":focus-visible")) return;
        const top = wrap.current.getBoundingClientRect().top;
        const s = -top / (innerHeight * PACE);
        const end = last ? Infinity : screens - 1;
        if (s < rest - 0.1 || s > end) scrollTo({ top: scrollY + top + innerHeight * PACE * (s < rest ? rest : end) });
      }}
    >
      <div ref={stage} className={styles.stage}>
        <div ref={frame} className={cn(styles.frame, last && styles.last)}>
          {children}
        </div>
      </div>
    </section>
  );
}
