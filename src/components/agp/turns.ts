import { span } from "@/hooks/useProgress";

/** How much scrolling one "screen" of the story takes. Higher is slower. page.tsx hands it to the CSS as --pace. */
export const PACE = 1.35;

type Box = { left: number; top: number; right: number; bottom: number };
/** t runs 0..1; w and h are the stage; door is the thing on the old stage that the new one grows out of. ink is how far the content has appeared. */
export type Turn = (t: number, w: number, h: number, door: Box | null) => { clip: string; opacity?: number; ink?: number };

/**
 * How one chapter turns into the next. One family, taken from the opening scene: something on the old page becomes the way
 * into the new one. All of them only cut the new stage; the old one stays pinned underneath.
 */

/** A message bubble or a picture grows until it is the whole screen. */
export const throughDoor: Turn = (t, w, h, door) => {
  const d = door ?? { left: w * 0.4, right: w * 0.6, top: h * 0.45, bottom: h * 0.55 };
  const k = 1 - span(t, 0.05, 1);
  const px = (v: number) => `${Math.max(0, v * k).toFixed(1)}px`;
  return { clip: `inset(${px(d.top)} ${px(w - d.right)} ${px(h - d.bottom)} ${px(d.left)} round ${px(14)})`, opacity: span(t, 0, 0.1), ink: span(t, 0.45, 0.85) };
};

/** A line across the screen parts, like a cinema screen opening. */
export const throughSlit: Turn = (t) => ({ clip: `inset(${(50 * (1 - span(t, 0, 1))).toFixed(2)}% 0)` });

/** Columns rise one after another. */
export const throughColumns: Turn = (t, w, h) => {
  const n = w < 700 ? 3 : 6;
  const at = Array.from({ length: n }, (_, i) => {
    const top = (h * (1 - span(t, (i / n) * 0.55, (i / n) * 0.55 + 0.5))).toFixed(1);
    return `${((w * i) / n).toFixed(1)}px ${top}px, ${((w * (i + 1)) / n).toFixed(1)}px ${top}px`;
  });
  return { clip: `polygon(0 ${h}px, ${at.join(", ")}, ${w}px ${h}px)` };
};

/** The corner of a newspaper page is lifted and pulled across. The folded flap itself is `.flap` in Work.module.css. */
export const throughPage: Turn = (t, w, h) => {
  const d = t * (w + h);
  return { clip: `inset(${Math.max(0, h - d).toFixed(1)}px 0 0 ${Math.max(0, w - d).toFixed(1)}px)` };
};

/** A circle opens from the door, the same way the lights come on in the opening scene. */
export const throughCircle: Turn = (t, w, h, door) => {
  const x = door ? (door.left + door.right) / 2 : w / 2;
  const y = door ? (door.top + door.bottom) / 2 : h;
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  return { clip: `circle(${(far * span(t, 0, 1)).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)` };
};
