"use client";

import { useEffect, useRef, type RefObject } from "react";

type Mode = "pin" | "enter" | "cross";
type Entry = { el: HTMLElement; mode: Mode; cb: (p: number, height: number) => void; now: number; live: boolean };

const entries = new Set<Entry>();
let frame = 0;
let size = ""; // the window the last frame was drawn for
let last = 0; // when the last frame of a glide was drawn; 0 while nothing moves
let tallest = 0;

/**
 * The height of the screen with a phone's address bar hidden: the CSS 100lvh that the chapters are built from.
 * Never use innerHeight for scroll progress. It changes as the bar slides away, and everything on the page jumps with it.
 */
export function screenHeight() {
  if (!tallest) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;height:100lvh;visibility:hidden";
    document.body.append(probe);
    tallest = probe.offsetHeight || innerHeight;
    probe.remove();
  }
  return tallest;
}

function target({ el, mode }: Entry, vh: number): [p: number, height: number] {
  const r = el.getBoundingClientRect();
  const p =
    mode === "pin" ? -r.top / Math.max(1, r.height - vh)
    : mode === "enter" ? (vh - r.top) / vh
    : (vh - r.top) / (vh + r.height);
  return [Math.min(1, Math.max(0, p)), r.height];
}

function tick(time: number) {
  frame = 0;
  const vh = screenHeight();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const live = [...entries].filter((e) => e.live);
  const next = live.map((e) => target(e, vh)); // read everything first, then write
  const redraw = size !== (size = `${innerWidth}x${vh}`);
  // By the clock, not by the frame, so a slow frame moves further instead of stuttering. 67 ms is 22% of the gap per frame at 60 Hz
  const ease = 1 - Math.exp(-(last ? time - last : 1000 / 60) / 67);
  let moving = false;
  live.forEach((e, i) => {
    const [to, height] = next[i];
    const gap = to - e.now;
    if (!gap && !redraw) return;
    if (Math.abs(gap) < 0.0001 || calm) e.now = to;
    else {
      e.now += gap * ease; // softens mouse-wheel steps without hijacking native scroll
      moving = true;
    }
    e.cb(e.now, height);
  });
  last = moving ? time : 0;
  if (moving) request();
}

function request() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function resized() {
  tallest = 0;
  request();
}

/**
 * Calls `cb` with 0..1 as `ref` scrolls. One shared rAF loop, idle when nothing moves.
 * - pin: progress through a tall wrapper that holds a sticky 100svh stage
 * - enter: 0 when the top edge touches the bottom of the screen, 1 when it reaches the top
 * - cross: 0 when it first appears, 1 when it has fully left
 * `cb` also gets the height of `ref`. Write styles straight to the DOM in it (transform/opacity only); do not set React state
 * every frame, and do not measure in it: chapters before it have already written, so the browser would lay the page out again.
 */
export function useProgress(ref: RefObject<HTMLElement | null>, mode: Mode, cb: Entry["cb"]) {
  const latest = useRef(cb);
  useEffect(() => {
    latest.current = cb;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const entry: Entry = { el, mode, cb: (p, height) => latest.current(p, height), now: 0, live: true };
    // Straight to where it belongs, without a glide
    const jump = () => {
      const [to, height] = target(entry, screenHeight());
      entry.now = to;
      entry.cb(to, height);
    };
    jump();
    entries.add(entry);
    const io = new IntersectionObserver(
      ([e]) => {
        entry.live = e.isIntersecting;
        // Off screen, so jump instead of easing: after a leap over it, a chapter must not still be open when it comes back
        jump();
      },
      { rootMargin: "20%" },
    );
    io.observe(el);
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", resized);
    return () => {
      entries.delete(entry);
      io.disconnect();
      if (!entries.size) {
        removeEventListener("scroll", request);
        removeEventListener("resize", resized);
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
