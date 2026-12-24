"use client";

import { useEffect, useRef } from "react";
import { FLAT } from "./Chapter";
import styles from "./Dock.module.css";
import { EnquireLink } from "./Enquire";

/** Floating "Message us" button: from the end of the hero until the contact chapter, which has its own box and opens out of this button. */
export function Dock() {
  const dock = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const end = document.getElementById("contact");
    if (!end) return;
    let timer = 0;
    let until = 0;
    const update = () => {
      timer = 0;
      if (performance.now() < until) request(); // chapters glide on for a moment after the scroll itself stops
      const el = dock.current;
      if (!el) return;
      const show = scrollY > innerHeight * 0.6 && end.getBoundingClientRect().top > innerHeight * (matchMedia(FLAT).matches ? 0.6 : -0.3); // pinned: the circle opens out of it first
      el.dataset.show = String(show);
      if (!show) return;
      // Take the colours of the section behind the button, so it is dark on the pastels and light on the dark chapters
      const box = el.getBoundingClientRect();
      const under = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2).find((x) => !el.contains(x));
      const ground = under?.closest("section")?.dataset.ground;
      if (ground && ground !== el.dataset.ground) el.dataset.ground = ground;
    };
    const request = () => {
      if (!timer) timer = window.setTimeout(update, 80);
    };
    const moved = () => {
      until = performance.now() + 700;
      request();
    };
    moved();
    addEventListener("scroll", moved, { passive: true });
    addEventListener("resize", moved);
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", moved);
      removeEventListener("resize", moved);
    };
  }, []);

  return (
    <div ref={dock} className={styles.dock} data-show="false" data-door="dock" data-ground="plum">
      <EnquireLink className="agp-button" />
    </div>
  );
}
