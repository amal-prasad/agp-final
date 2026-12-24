"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { work } from "@/content/agp";
import { span, stepped } from "@/hooks/useProgress";
import { Chapter } from "../Chapter";
import { say } from "../say";
import { throughDoor, throughPage } from "../turns";
import styles from "./Work.module.css";

const STEP = 0.62; // screens of scrolling per step

/** Where a thing rests at one step: across and down from the middle of the desk in % of the desk, size, tilt, opacity. */
type Pose = readonly [x: number, y: number, size: number, tilt: number, seen: number];
type Thing = {
  id: string;
  /** The step this thing explains; on a flat page it sits under that step's line. */
  step: number;
  /** One pose per step, the last one holds. `tall` is for phones and upright tablets. */
  wide: readonly Pose[];
  tall: readonly Pose[];
  node: ReactNode;
};

function pose(list: readonly Pose[], at: number) {
  const k = Math.min(list.length - 1, Math.floor(at));
  const a = list[k];
  const b = list[Math.min(list.length - 1, k + 1)];
  return a.map((v, i) => v + (b[i] - v) * (at - k));
}

type Project = typeof work.untouch | typeof work.janshakti;

/** Writes one frame of a story. `raw` counts steps steadily; things and lines rest on a step, then move to the next. */
function drawStory(root: HTMLElement, project: Project, things: readonly Thing[], raw: number) {
  const n = project.steps.length;
  const at = stepped(raw, n);
  const wide = matchMedia("(min-width: 900px)").matches;
  // Only on the two things that use it: on the root it would restyle everything inside, every frame
  root.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => el.style.setProperty("--at", at.toFixed(4)));
  root.querySelectorAll<HTMLElement>("[data-line]").forEach((el, i) => {
    const v = i - at; // above 0: still to come
    const seen = Math.max(0, 1 - Math.abs(v) * 2.3);
    el.style.opacity = seen.toFixed(3);
    if (!seen) return;
    el.style.transform = `translateY(${(v * 70).toFixed(1)}px)`;
  });
  root.querySelectorAll<HTMLElement>("[data-thing]").forEach((el) => {
    const t = things.find((x) => x.id === el.dataset.thing);
    if (!t) return;
    const [x, y, size, tilt, seen] = pose(wide ? t.wide : t.tall, at);
    el.style.opacity = seen.toFixed(3);
    if (!seen) return; // no need to move what nobody sees
    el.style.transform = `translate(-50%, -50%) translate(calc(var(--ux) * ${x.toFixed(2)}), calc(var(--uy) * ${y.toFixed(2)})) rotate(${tilt.toFixed(2)}deg) scale(${size.toFixed(4)})`;
    el.style.setProperty("--read", span(raw, t.step - 0.25, t.step + 0.5).toFixed(4)); // what plays on the screen itself
  });
}

function Story({ root, project, things }: { root: RefObject<HTMLDivElement | null>; project: Project; things: readonly Thing[] }) {
  return (
    <div ref={root} className={styles.story} style={{ "--n": project.steps.length } as CSSProperties}>
      <header className={styles.name}>
        <h3>{project.name}</h3>
        <p>{project.built}</p>
      </header>
      <ol className={styles.steps}>
        {project.steps.map((s, i) => (
          <li key={s.line}>
            <div data-line className={styles.line}>
              <p className="agp-say">{say(s.line)}</p>
              <p className={styles.label}>{s.label}</p>
            </div>
            {things
              .filter((t) => t.step === i)
              .map((t) => (
                <div key={t.id} data-thing={t.id} className={styles.thing}>
                  {t.node}
                </div>
              ))}
          </li>
        ))}
      </ol>
      <span data-at className={styles.bars} aria-hidden="true">
        {project.steps.map((s, i) => (
          <i key={s.line} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
      {"note" in project ? <p className={styles.note}>{project.note}</p> : null}
    </div>
  );
}

function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={styles.phone}>
      <div className={`${styles.screen} ${className ?? ""}`}>{children}</div>
    </div>
  );
}

const PHONE = "(min-width: 900px) 24vw, 56vw";
const shot = (name: string, w: number, h: number, alt: string, sizes = PHONE) => <Image src={`/agp/work/${name}.webp`} width={w} height={h} alt={alt} sizes={sizes} />;

/* ---- Untouch Destination ---- */

/** Loose questions at step 0; at step 1 they are pulled into the phone. */
const ASK_AT: readonly { wide: Pose; tall: Pose }[] = [
  { wide: [-26, -33, 1.1, -5, 1], tall: [-14, -40, 1, -4, 1] },
  { wide: [21, -24, 1, 4, 1], tall: [16, -22, 0.94, 4, 1] },
  { wide: [-12, -7, 1.25, 2, 1], tall: [-18, -4, 1.04, 2, 1] },
  { wide: [25, 8, 1.1, -3, 1], tall: [17, 14, 0.94, -4, 1] },
  { wide: [-25, 22, 1, 5, 1], tall: [-15, 31, 0.98, 3, 1] },
];

const untouchThings: readonly Thing[] = [
  ...work.untouch.asks.map((text, i): Thing => ({
    id: `ask${i}`,
    step: 0,
    wide: [ASK_AT[i].wide, [0, 0, 0.2, 0, 0]],
    tall: [ASK_AT[i].tall, [0, 0, 0.2, 0, 0]],
    node: <p className={styles.ask} data-ground="white">{text}</p>,
  })),
  {
    id: "chat",
    step: 1,
    wide: [[0, 110, 0.9, 8, 1], [0, 0, 1, 0, 1], [-27, 2, 0.8, -5, 1], [-38, 4, 0.7, -7, 1], [-60, 10, 0.6, -9, 0]],
    tall: [[0, 120, 0.9, 8, 1], [0, 0, 1, 0, 1], [-34, 8, 0.8, -7, 1], [-60, 20, 0.7, -9, 0], [-60, 20, 0.7, -9, 0]],
    node: (
      <div className={styles.chat}>
        <div className={styles.contact} data-ground="white">
          <span>A</span> Ananya
        </div>
        {shot("untouch-chat", 806, 978, "Sample chat: the assistant names the trip, sends the plan, and passes a group price to the team", "(min-width: 900px) 28vw, 72vw")}
      </div>
    ),
  },
  {
    id: "needs",
    step: 2,
    wide: [[70, 60, 1, 14, 0], [70, 30, 1, 14, 0], [14, 0, 1, 2, 1], [-5, 2, 0.84, -2, 1], [-30, 10, 0.6, -5, 0]],
    tall: [[90, 40, 1, 14, 0], [90, 30, 1, 14, 0], [12, 0, 1, 2, 1], [-32, 8, 0.8, -7, 1], [-60, 20, 0.7, -9, 0]],
    node: <Phone>{shot("untouch-needs", 780, 1560, "The Needs you list: two customers waiting for a person")}</Phone>,
  },
  {
    id: "inbox",
    step: 3,
    wide: [[80, 30, 1, 12, 0], [80, 30, 1, 12, 0], [80, 30, 1, 12, 0], [27, 0, 1, 3, 1], [0, 10, 0.6, 0, 0]],
    tall: [[95, 30, 1, 12, 0], [95, 30, 1, 12, 0], [95, 30, 1, 12, 0], [12, 0, 1, 2, 1], [0, 64, 0.8, 0, 0]],
    node: <Phone>{shot("untouch-inbox", 780, 1560, "The inbox: every customer, their question and how keen they are")}</Phone>,
  },
  {
    id: "leads",
    step: 4,
    wide: [[0, 120, 0.8, -6, 0], [0, 120, 0.8, -6, 0], [0, 120, 0.8, -6, 0], [0, 120, 0.8, -6, 0], [-3, -20, 1, -1.5, 1]],
    tall: [[0, 130, 0.8, -6, 0], [0, 130, 0.8, -6, 0], [0, 130, 0.8, -6, 0], [0, 130, 0.8, -6, 0], [0, -24, 1, -2, 1]],
    node: <div className={styles.card}>{shot("untouch-leads", 1180, 465, "Chart: new leads per day from Facebook ads, Instagram ads and WhatsApp", "(min-width: 900px) 50vw, 92vw")}</div>,
  },
  {
    id: "ads",
    step: 4,
    wide: [[10, 150, 0.8, 8, 0], [10, 150, 0.8, 8, 0], [10, 150, 0.8, 8, 0], [10, 150, 0.8, 8, 0], [3, 23, 1, 1.5, 1]],
    tall: [[0, 160, 0.8, 8, 0], [0, 160, 0.8, 8, 0], [0, 160, 0.8, 8, 0], [0, 160, 0.8, 8, 0], [0, 17, 1, 1.5, 1]],
    node: <div className={styles.card}>{shot("untouch-ads", 1180, 361, "Table: leads and bookings for each ad", "(min-width: 900px) 50vw, 92vw")}</div>,
  },
];

const UNTOUCH_FROM = 1.4;
const UNTOUCH_SCREENS = UNTOUCH_FROM + STEP * (work.untouch.steps.length - 0.4) + 1;

function Untouch() {
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const draw = (s: number) => {
    title.current?.style.setProperty("--gone", span(s, 0.95, 1.25).toFixed(4));
    if (!root.current) return;
    root.current.style.setProperty("--open", span(s, UNTOUCH_FROM - 0.25, UNTOUCH_FROM).toFixed(4));
    drawStory(root.current, work.untouch, untouchThings, (s - UNTOUCH_FROM) / STEP);
  };
  return (
    <Chapter ground="plum" turn={throughDoor} door="travel" screens={UNTOUCH_SCREENS} onScroll={draw} labelledBy="work-title">
      <h2 ref={title} id="work-title" className={`agp-say ${styles.title}`}>
        {say(work.title)}
      </h2>
      <Story root={root} project={work.untouch} things={untouchThings} />
    </Chapter>
  );
}

/* ---- Janshakti Ujala ---- */

/** The front page cut into its real blocks: box (left, top, width, height in % of the page) and where each one lies while loose. */
const PIECES = [
  { box: [0, 0, 100, 30.5], loose: [-14, -24, -6] },
  { box: [3, 31, 94, 5], loose: [6, -2, 4] },
  { box: [3, 37, 94, 16.5], loose: [-20, 38, 8] },
  { box: [3, 55, 15.5, 45], loose: [-30, -14, -12] },
  { box: [18.8, 55, 46.7, 45], loose: [-6, 5, 5] },
  { box: [65.8, 55, 31.2, 45], loose: [16, 12, 11] },
] as const;

const janshaktiThings: readonly Thing[] = [
  {
    id: "studio",
    step: 2,
    wide: [[2, 0, 1.45, 0, 1], [6, -2, 1.45, 0, 1], [0, 2, 1, 0, 1], [-8, -4, 0.86, -3, 1]],
    tall: [[-2, 7, 1.5, 0, 1], [0, -12, 1.72, 0, 1], [0, 0, 1, 0, 1], [0, -26, 0.86, -3, 1]],
    node: (
      <div data-at className={styles.studio}>
        <span className={styles.app}>{shot("janshakti-app", 1400, 760, "The e-paper app with the Janshakti Ujala front page open", "(min-width: 900px) 80vw, 160vw")}</span>
        <span className={styles.page}>
          {PIECES.map(({ box: [l, t, w, h], loose: [x, y, r] }, i) => (
            <span
              key={i}
              className={styles.piece}
              style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, "--x": x, "--y": y, "--r": r, "--i": i } as CSSProperties}
            >
              <Image
                src="/agp/work/janshakti-page.webp"
                alt=""
                width={696}
                height={494}
                sizes="(min-width: 900px) 48vw, 90vw"
                style={{ width: `${1e4 / w}%`, height: `${1e4 / h}%`, left: `${(-100 * l) / w}%`, top: `${(-100 * t) / h}%` }}
              />
            </span>
          ))}
        </span>
      </div>
    ),
  },
  {
    id: "paste",
    step: 1,
    wide: [[-60, 60, 0.9, -10, 0], [-26, 26, 1, -4, 1], [-50, 70, 0.9, -10, 0]],
    tall: [[-60, 90, 0.9, -10, 0], [-12, 27, 1, -4, 1], [-50, 90, 0.9, -10, 0]],
    node: <div className={`${styles.card} ${styles.paste}`}>{shot("janshakti-paste", 688, 498, "The box where a story is pasted; the app says which page it will go on", "(min-width: 900px) 26vw, 62vw")}</div>,
  },
  {
    id: "site",
    step: 3,
    wide: [[60, 110, 1, 12, 0], [60, 110, 1, 12, 0], [50, 110, 1, 12, 1], [26, 2, 1, 3, 1]],
    tall: [[20, 130, 1, 12, 0], [20, 130, 1, 12, 0], [20, 130, 1, 12, 1], [14, 8, 0.8, 3, 1]],
    node: <Phone className={styles.site}>{shot("janshakti-site", 780, 2560, "The Janshakti Ujala news website on a phone")}</Phone>,
  },
];

const JANSHAKTI_FROM = 0.95;
const PRINT_FROM = JANSHAKTI_FROM + STEP * (work.janshakti.steps.length - 0.45);
const JANSHAKTI_SCREENS = PRINT_FROM + 1.05 + 1;

function Janshakti() {
  const root = useRef<HTMLDivElement>(null);
  const print = useRef<HTMLParagraphElement>(null);
  const { lead, clients } = work.print;
  const draw = (s: number) => {
    if (!root.current) return;
    drawStory(root.current, work.janshakti, janshaktiThings, (s - JANSHAKTI_FROM) / STEP);
    root.current.style.setProperty("--gone", span(s, PRINT_FROM, PRINT_FROM + 0.55).toFixed(4));
    print.current?.style.setProperty("--come", span(s, PRINT_FROM + 0.1, PRINT_FROM + 0.6).toFixed(4));
    print.current?.style.setProperty("--p", Math.min(1, Math.max(0, (s - PRINT_FROM - 0.35) / 0.65)).toFixed(4));
  };
  return (
    <Chapter ground="plum-deep" turn={throughPage} screens={JANSHAKTI_SCREENS} onScroll={draw}>
      <Story root={root} project={work.janshakti} things={janshaktiThings} />
      <p ref={print} className={`agp-say ${styles.print}`} style={{ "--n": clients.length + 1 } as CSSProperties}>
        <span style={{ "--i": 0 } as CSSProperties}>{lead} </span>
        {clients.map((c, i) => (
          <span key={c} style={{ "--i": i + 1 } as CSSProperties}>
            {c}
            {i < clients.length - 1 ? ", " : "."}
          </span>
        ))}
      </p>
      <span data-flap className={styles.flap} aria-hidden="true" />
    </Chapter>
  );
}

export function Work() {
  return (
    <>
      <Untouch />
      <Janshakti />
    </>
  );
}
