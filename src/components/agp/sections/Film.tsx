"use client";

import { getImageProps } from "next/image";
import { useCallback, useRef, useState } from "react";
import { film } from "@/content/agp";
import { span } from "@/hooks/useProgress";
import { Chapter } from "../Chapter";
import { say } from "../say";
import { Mark } from "../Mark";
import { throughSlit } from "../turns";
import styles from "./Film.module.css";

const TALL = "(max-width: 639px)"; // the vertical film; Film.module.css uses the same width
const wide = getImageProps({ alt: "", src: film.wide.poster, width: 1280, height: 720, sizes: "(min-width: 900px) 78vw, 100vw" }).props;
const tall = getImageProps({ alt: "", src: film.tall.poster, width: 720, height: 1280, sizes: "100vw" }).props;

const SCREENS = 3;

export function Film() {
  const [playing, setPlaying] = useState<typeof film.wide | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const start = useCallback((el: HTMLVideoElement | null) => {
    video.current = el;
    el?.focus();
  }, []);

  const draw = (s: number) => {
    root.current?.style.setProperty("--rise", span(s, 0.9, 1.65).toFixed(4));
    if (s > SCREENS - 0.4) video.current?.pause(); // the next chapter is about to cover it
  };

  return (
    <Chapter ground="mint" turn={throughSlit} screens={SCREENS} rest={1.8} onScroll={draw} labelledBy="film-title">
      <div ref={root} className={styles.root}>
        <Mark topic={film.topic} />
        <h2 id="film-title" className={`agp-say ${styles.head}`}>
          {say(film.title)}
        </h2>
        <div className={styles.stage}>
          <div className={styles.frame}>
            {playing ? (
              <video ref={start} className={styles.media} controls autoPlay playsInline preload="none" poster={playing.poster} tabIndex={0}>
                <source src={playing.src} type="video/mp4" />
                <track kind="captions" src={film.captions} srcLang="en" label="English" />
              </video>
            ) : (
              <>
                <picture>
                  <source media={TALL} srcSet={tall.srcSet} sizes={tall.sizes} />
                  <img {...wide} alt="" className={styles.media} />
                </picture>
                <button type="button" className={styles.play} onClick={() => setPlaying(matchMedia(TALL).matches ? film.tall : film.wide)}>
                  <span className="agp-button">
                    <svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true">
                      <path d="M1 1.2v11.6L11 7z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                    {film.play}
                  </span>
                </button>
              </>
            )}
          </div>
          <p className={styles.note}>{film.note}</p>
        </div>
      </div>
    </Chapter>
  );
}
