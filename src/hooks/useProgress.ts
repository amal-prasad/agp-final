"use client";

import { useEffect, useRef, type RefObject } from "react";

type Mode = "pin" | "enter" | "cross";
type Entry = { el: HTMLElement; mode: Mode; cb: (p: number) => void; now: number; live: boolean };

const entries = new Set<Entry>();
let frame = 0;
let size = ""; // the window the last frame was drawn for

function target({ el, mode }: Entry, vh: number) {
  const r = el.getBoundingClientRect();
  const p =
    mode === "pin" ? -r.top / Math.max(1, r.height - vh)
    : mode === "enter" ? (vh - r.top) / vh
    : (vh - r.top) / (vh + r.height);
  return Math.min(1, Math.max(0, p));
}

function tick() {
  frame = 0;
  const vh = window.innerHeight;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const live = [...entries].filter((e) => e.live);
  const next = live.map((e) => target(e, vh)); // read everything first, then write
  const resized = size !== (size = `${innerWidth}x${vh}`);
  let moving = false;
  live.forEach((e, i) => {
    const gap = next[i] - e.now;
    if (!gap && !resized) return;
    if (Math.abs(gap) < 0.0004 || calm) e.now = next[i];
    else {
      e.now += gap * 0.22; // softens mouse-wheel steps without hijacking native scroll
      moving = true;
    }
    e.cb(e.now);
  });
  if (moving) request();
}

function request() {
  if (!frame) frame = requestAnimationFrame(tick);
}

/**
 * Calls `cb` with 0..1 as `ref` scrolls. One shared rAF loop, idle when nothing moves.
 * - pin: progress through a tall wrapper that holds a sticky 100svh stage
 * - enter: 0 when the top edge touches the bottom of the screen, 1 when it reaches the top
 * - cross: 0 when it first appears, 1 when it has fully left
 * Write styles straight to the DOM in `cb` (transform/opacity only); do not set React state every frame.
 */
export function useProgress(ref: RefObject<HTMLElement | null>, mode: Mode, cb: (p: number) => void) {
  const latest = useRef(cb);
  useEffect(() => {
    latest.current = cb;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const entry: Entry = { el, mode, cb: (p) => latest.current(p), now: 0, live: true };
    entry.now = target(entry, window.innerHeight);
    entry.cb(entry.now);
    entries.add(entry);
    const io = new IntersectionObserver(
      ([e]) => {
        entry.live = e.isIntersecting;
        // Off screen, so jump instead of easing: after a leap over it, a chapter must not still be open when it comes back
        entry.now = target(entry, window.innerHeight);
        entry.cb(entry.now);
      },
      { rootMargin: "20%" },
    );
    io.observe(el);
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    return () => {
      entries.delete(entry);
      io.disconnect();
      if (!entries.size) {
        removeEventListener("scroll", request);
        removeEventListener("resize", request);
      }
    };
  }, [ref, mode]);
}

/** Maps p from [a, b] to 0..1, clamped, with a soft ease. */
export function span(p: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Turns steady progress (in steps) into "rest, then move": stays on a step for its first 45%, then eases to the next. */
export function stepped(raw: number, count: number) {
  const r = Math.min(count - 1, Math.max(0, raw));
  const k = Math.floor(r);
  return k + span(r - k, 0.45, 1);
}
