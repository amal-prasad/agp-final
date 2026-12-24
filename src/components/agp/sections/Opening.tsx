"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { answer, company, enquiry, hero, problem } from "@/content/agp";
import { screenHeight, span, useProgress } from "@/hooks/useProgress";
import { EnquireLink } from "../Enquire";
import { Logo } from "../Logo";
import { Mark } from "../Mark";
import { say } from "../say";
import { PACE } from "../turns";
import styles from "./Opening.module.css";

/** Minutes between 11:47 pm and 9:10 am, the wait the counter runs through. */
const WAIT = 9 * 60 + 23;

/** When each part of the pinned scene happens, as progress 0..1 through it. */
const T = { leave: [0.02, 0.2], night: [0.08, 0.2], ask: [0.15, 0.25], count: [0.2, 0.46], day: [0.48, 0.6], phone: [0.47, 0.57], dock: [0.49, 0.62], chat: [0.64, 0.73, 0.82, 0.91] } as const;

/**
 * The hero is a picture taken straight from above (scripts/agp-media/still/scene.py), so the live message can sit
 * on the photographed phone. `phone` is the phone's centre as a share of the picture, `cm` the picture's width in
 * centimetres, `at` the object-position. Change these together with PHONE, VIEW and TILT in scene.py.
 */
const PHOTO = {
  wide: { src: "/agp/still/hero.webp", w: 2400, h: 1500, cm: 36, phone: [0.6444, 0.5267], at: [0.72, 0.5] },
  tall: { src: "/agp/still/hero-tall.webp", w: 1320, h: 2252, cm: 17, phone: [0.5, 0.6103], at: [0.5, 0.2] },
} as const;
const TILT = -9;

const wide = getImageProps({ alt: "", src: PHOTO.wide.src, width: PHOTO.wide.w, height: PHOTO.wide.h, sizes: "max(100vw, 160svh)" }).props;
const tall = getImageProps({ alt: "", src: PHOTO.tall.src, width: PHOTO.tall.w, height: PHOTO.tall.h, sizes: "max(100vw, 59svh)", loading: "eager", fetchPriority: "high" }).props;

/** Where the message pops up on the phone, for a stage of w x h covered by the picture. */
function onPhone(w: number, h: number, cardWidth: number): Spot {
  const p = w >= h ? PHOTO.wide : PHOTO.tall;
  const k = Math.max(w / p.w, h / p.h);
  const cm = (p.w * k) / p.cm;
  const down = 0.7 * cm; // just under the clock
  const a = (-TILT * Math.PI) / 180;
  return {
    x: (w - p.w * k) * p.at[0] + p.phone[0] * p.w * k + down * Math.sin(a),
    y: (h - p.h * k) * p.at[1] + p.phone[1] * p.h * k + down * Math.cos(a),
    s: (7.7 * cm) / cardWidth, // a little wider than the phone, so it reads as popping out of it
  };
}

type Spot = { x: number; y: number; s: number };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function Opening() {
  const wrap = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const spots = useRef<{ hero: Spot; night: Spot; dock: Spot } | null>(null);

  // Where the message card rests in each act. Measured from layout, so transforms do not disturb it.
  useEffect(() => {
    const measure = () => {
      if (!stage.current || !card.current || !slot.current || !night.current) return;
      const { offsetWidth: w, offsetHeight: h } = stage.current; // the picture covers all of this
      const seen = night.current.offsetHeight; // what is left of it while a phone shows its address bar
      let x = 0;
      let y = 0;
      for (let el: HTMLElement | null = slot.current; el && el !== stage.current; el = el.offsetParent as HTMLElement | null) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      const roomy = w >= 900;
      const cw = card.current.offsetWidth;
      const ch = card.current.offsetHeight;
      const s = slot.current.offsetWidth / cw;
      slot.current.style.height = `${ch * s}px`;
      spots.current = {
        hero: onPhone(w, h, cw),
        night: roomy ? { x: w * 0.79, y: seen * 0.42, s: 1.3 } : { x: w / 2, y: seen * 0.66, s: Math.min(1.08, (w - 40) / cw) },
        dock: { x: x + slot.current.offsetWidth / 2, y: y + (ch * s) / 2, s },
      };
      stage.current.dataset.placed = "true";
      stage.current.style.setProperty("--phone-x", `${spots.current.hero.x}px`);
      stage.current.style.setProperty("--phone-y", `${spots.current.hero.y}px`);
      draw(progress.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    document.fonts.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const progress = useRef(0);
  const minutes = useRef(-1);

  function draw(p: number) {
    progress.current = p;
    const st = stage.current;
    if (!st) return;
    const set = (k: string, v: number) => st.style.setProperty(k, v.toFixed(4));
    set("--leave", span(p, ...T.leave));
    set("--dark", span(p, ...T.night));
    set("--ask", span(p, ...T.ask));
    set("--day", span(p, ...T.day));
    set("--phone", span(p, ...T.phone));
    st.dataset.act = p < 0.12 ? "hero" : p < 0.5 ? "night" : "day";
    if (wrap.current) wrap.current.dataset.ground = { hero: "white", night: "plum", day: "peach" }[st.dataset.act]; // the floating button reads this
    st.dataset.chat = String(T.chat.filter((t) => p >= t).length);

    const m = Math.round(span(p, ...T.count) * WAIT);
    if (m !== minutes.current && counter.current) {
      minutes.current = m;
      counter.current.textContent = `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
    }

    const at = spots.current;
    if (at && card.current) {
      const a = span(p, ...T.leave);
      const b = span(p, ...T.dock);
      const x = mix(mix(at.hero.x, at.night.x, a), at.dock.x, b);
      const y = mix(mix(at.hero.y, at.night.y, a), at.dock.y, b);
      const s = mix(mix(at.hero.s, at.night.s, a), at.dock.s, b);
      const r = mix(mix(TILT, 5, a), 0, b);
      card.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      card.current.style.opacity = "1";
    }
  }

  // The scene itself is 4.2 screens long; whatever the wrapper has beyond that is the next chapter opening over it.
  useProgress(wrap, "pin", (p, height) => draw(Math.min(1, (p * (height - screenHeight())) / (4.2 * PACE * screenHeight()))));

  const below = useRef<HTMLDivElement>(null);
  const bubbles = useRef<HTMLDivElement>(null);
  useProgress(below, "enter", (p) => bubbles.current?.style.setProperty("--p", matchMedia("(prefers-reduced-motion: reduce)").matches ? "1" : p.toFixed(4)));

  return (
    <>
      <section ref={wrap} className={styles.wrap} data-ground="white">
        <div ref={stage} className={styles.stage} data-act="hero" data-chat="0">
          <picture className={styles.photo}>
            <source media="(min-aspect-ratio: 1/1)" srcSet={wide.src} />
            <img {...tall} alt="" />
          </picture>
          <div className={styles.night} />

          <div className={styles.hero} data-ground="white">
            <header className={styles.bar}>
              <Logo className={styles.logo} title={company.name} />
              <EnquireLink className={`agp-button ${styles.cta}`} />
            </header>
            <div className={styles.words}>
              <h1 className={`agp-say ${styles.title}`}>
                {say(hero.title[0])}{" "}
                <br />
                {say(hero.title[1])}
              </h1>
              <p className={styles.intro}>{say(hero.intro)}</p>
            </div>
          </div>

          <div ref={night} className={styles.problem} data-ground="plum">
            <Mark topic={problem.topic} time={problem.time} />
            <div className={styles.problemText}>
              <h2 className="agp-say">{say(problem.title)}</h2>
              <p>{say(problem.body)}</p>
            </div>
            <p className={styles.counter}>
              {problem.counter} <span ref={counter}>0 h 00 min</span>
            </p>
          </div>

          <div className={styles.answer} data-ground="peach">
            <Mark topic={answer.topic} time={answer.time} />
            <h2 className={`agp-say ${styles.answerTitle}`}>{say(answer.title)}</h2>
            <div className={styles.phone}>
              <div className={styles.screen} data-ground="white">
                <div className={styles.contact}>
                  <span className={styles.avatar}>{enquiry.name[0]}</span>
                  <span>
                    {enquiry.name}
                    <small>{answer.header}</small>
                  </span>
                </div>
                <div className={styles.chat}>
                  <div ref={slot} className={styles.slot} />
                  {answer.chat.map((m, i) => (
                    <p key={m.text} className={styles.bubble} data-from={m.from} data-n={i + 1} data-door={m.from === "team" ? "reply" : undefined}>
                      {"name" in m ? <strong>{m.name}</strong> : null}
                      {m.text}
                      {"file" in m ? <span className={styles.file}>{m.file}</span> : null}
                      {"tag" in m ? <span className={styles.tag}>{m.tag}</span> : null}
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <p className={`agp-say ${styles.side}`} data-side="left">
              {say(answer.left)}
            </p>
            <p className={`agp-say ${styles.side}`} data-side="right">
              {say(answer.right)}
            </p>
            <p className={styles.sample}>{answer.note}</p>
          </div>

          <div ref={card} className={styles.enquiry} data-ground="white">
            <strong>{enquiry.name}</strong>
            <p>{enquiry.text}</p>
            <small>{enquiry.time}</small>
          </div>
        </div>
      </section>

      <section ref={below} className={styles.below} data-ground="peach">
        <div ref={bubbles} className={styles.belowStage}>
          <p className="agp-say">{say(answer.left)}</p>
          <p className="agp-say" data-door="reply">
            {say(answer.right)}
          </p>
        </div>
      </section>
    </>
  );
}
