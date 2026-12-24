"use client";

import Image from "next/image";
import { useRef } from "react";
import { jobs } from "@/content/agp";
import { stepped } from "@/hooks/useProgress";
import { Chapter } from "../Chapter";
import { Mark } from "../Mark";
import { say } from "../say";
import { throughDoor } from "../turns";
import styles from "./FiveJobs.module.css";

const STEP = 0.5; // screens of scrolling per job
const SCREENS = 0.9 + STEP * (jobs.rows.length - 0.5) + 1.1;

export function FiveJobs() {
  const list = useRef<HTMLOListElement>(null);

  const draw = (s: number) => {
    if (!list.current) return;
    const at = stepped((s - 0.9) / STEP, jobs.rows.length);
    ([...list.current.children] as HTMLElement[]).forEach((li, i) => {
      const v = at - i; // below 0: still to come, 0: now, above 0: done
      li.style.setProperty("--wait", Math.min(1, Math.max(0, -v)).toFixed(4));
      li.style.setProperty("--done", Math.max(0, v).toFixed(4));
      li.style.setProperty("--now", Math.max(0, 1 - Math.abs(v) * 2.2).toFixed(4));
    });
  };

  return (
    <Chapter ground="white" turn={throughDoor} door="reply" screens={SCREENS} onScroll={draw} labelledBy="jobs-title">
      <div className={styles.board}>
        <Mark time={jobs.time} topic={jobs.topic} />
        <h2 id="jobs-title" className={`agp-say ${styles.head}`}>
          {say(jobs.title)}
        </h2>
        <ol ref={list} className={styles.list}>
          {jobs.rows.map((row) => (
            <li key={row.service} className={styles.row}>
              <h3 className={styles.service}>{row.service}</h3>
              <div className={styles.shot}>
                <Image src={row.image} alt="" width={960} height={640} sizes="(min-width: 900px) 44vw, 92vw" />
              </div>
              <p className={styles.line}>{say(row.line)}</p>
              <p className={styles.when}>
                {row.when}
                <svg className={styles.ticks} viewBox="0 0 24 14" aria-hidden="true">
                  <path d="m1.5 7.5 4.5 4.5L15.5 2M11 11l1 1L21.5 2" />
                </svg>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </Chapter>
  );
}
