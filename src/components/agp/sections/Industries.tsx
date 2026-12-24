"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { industries } from "@/content/agp";
import { span } from "@/hooks/useProgress";
import { Chapter } from "../Chapter";
import { say } from "../say";
import { throughColumns } from "../turns";
import styles from "./Industries.module.css";

const SCREENS = 3.2;

export function Industries() {
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const walked = useRef(0);

  // Scrolling the page walks the row sideways. It adds to the row's own position, so dragging, swiping and arrow keys still work.
  const draw = (s: number) => {
    root.current?.style.setProperty("--in", span(s, 0.15, 1.05).toFixed(4));
    const ul = row.current;
    if (!ul) return;
    const walk = Math.min(1, Math.max(0, (s - 0.95) / (SCREENS - 2.1))) * (ul.scrollWidth - ul.clientWidth);
    const step = walk - walked.current;
    if (!step) return;
    const from = ul.scrollLeft;
    if (!drag.current) ul.scrollLeft = from + step;
    const went = ul.scrollLeft - from;
    walked.current += Math.abs(went - step) < 1 ? went : step; // browsers round scrollLeft: carry what was lost into the next frame
  };

  return (
    <Chapter ground="white" turn={throughColumns} screens={SCREENS} onScroll={draw} labelledBy="industries">
      <div ref={root} className={styles.root}>
        <h2 id="industries" className={`agp-say ${styles.title}`}>
          {say(industries.title)}
        </h2>
        <ul
          ref={row}
          className={styles.row}
          tabIndex={0}
          aria-label={industries.label}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse" || !row.current) return;
            drag.current = { x: e.clientX, left: row.current.scrollLeft };
            row.current.setPointerCapture(e.pointerId);
            row.current.dataset.drag = "true";
          }}
          onPointerMove={(e) => {
            if (drag.current && row.current) row.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
          }}
          onLostPointerCapture={() => {
            drag.current = null;
            if (row.current) delete row.current.dataset.drag;
          }}
        >
          {industries.items.map((it, i) => (
            <li key={it.id} className={styles.card} style={{ "--i": i } as CSSProperties}>
              <Image src={`/agp/still/${it.id}.webp`} alt="" width={960} height={1200} sizes="(min-width: 900px) 24vw, 68vw" draggable={false} data-door={it.id} />
              <div>
                <h3>{it.name}</h3>
                <p>{it.does}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className={styles.note}>{industries.label}</p>
      </div>
    </Chapter>
  );
}
