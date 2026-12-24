"use client";

import { useRef } from "react";
import { company, contact } from "@/content/agp";
import { span, useProgress } from "@/hooks/useProgress";
import { Chapter } from "../Chapter";
import { Composer } from "../Enquire";
import { Logo } from "../Logo";
import { say } from "../say";
import { throughCircle } from "../turns";
import styles from "./Contact.module.css";

export function Contact() {
  const root = useRef<HTMLDivElement>(null);
  const footer = useRef<HTMLElement>(null);
  useProgress(footer, "cross", (p) => {
    // How much of the footer is on screen: the wordmark has fully risen exactly when the page ends
    const h = footer.current?.offsetHeight;
    if (h) footer.current?.style.setProperty("--p", Math.min(1, (p * (innerHeight + h)) / h).toFixed(4));
  });

  return (
    <Chapter ground="plum-black" turn={throughCircle} door="dock" screens={1} last labelledBy="contact-title" onScroll={(s) => root.current?.style.setProperty("--in", span(s, 0.35, 1).toFixed(4))}>
      <div ref={root} className={styles.root}>
        <div className={styles.enquiry}>
          <h2 id="contact-title" className={`agp-say ${styles.ask}`}>
            {say(contact.title)}
          </h2>
          <div className={styles.write}>
            <Composer />
          </div>
        </div>

        <footer ref={footer} className={styles.footer}>
          <div className={styles.details}>
            <a href={company.phoneHref}>{company.phoneLabel}</a>
            <a href={`mailto:${company.email}`}>{company.email}</a>
            <a href={company.mapHref} target="_blank" rel="noopener">
              {company.address.join(", ")}
            </a>
            <span>© 2026 {company.name}</span>
          </div>
          <div className={styles.mark}>
            <Logo title={company.name} />
          </div>
        </footer>
      </div>
    </Chapter>
  );
}
