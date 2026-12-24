"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { company, enquire, enquiryMessage } from "@/content/agp";
import styles from "./Enquire.module.css";
import { say } from "./say";

const DIALOG = "enquire";

/** Opens the message box over the page. Without JS it jumps to the same box in the contact section. */
export function EnquireLink({ className, children = enquire.open }: { className?: string; children?: ReactNode }) {
  return (
    <a
      href="#contact"
      className={className}
      onClick={(e) => {
        const dialog = document.getElementById(DIALOG);
        if (!(dialog instanceof HTMLDialogElement) || !dialog.showModal) return;
        e.preventDefault();
        dialog.dataset.ground = e.currentTarget.closest<HTMLElement>("[data-ground]")?.dataset.ground; // the box opens in the colours of the section it is over
        dialog.showModal();
      }}
    >
      {children}
    </a>
  );
}

/** Pick what you need, type, send. The site has no inbox of its own, so sending hands the text to WhatsApp. */
export function Composer() {
  const id = useId();
  const [needs, setNeeds] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const toggle = (need: string) => setNeeds((now) => (now.includes(need) ? now.filter((n) => n !== need) : [...now, need]));

  return (
    <div className={styles.composer}>
      <div className={styles.needs} role="group" aria-labelledby={`${id}-need`}>
        <span id={`${id}-need`}>{enquire.needsLabel}</span>
        {enquire.needs.map((n) => (
          <button key={n.label} type="button" aria-pressed={needs.includes(n.text)} onClick={() => toggle(n.text)}>
            {n.label}
          </button>
        ))}
      </div>
      <label htmlFor={id} className="sr-only">
        {enquire.textLabel}
      </label>
      <textarea id={id} rows={3} maxLength={1000} placeholder={enquire.placeholder} value={typed} onChange={(e) => setTyped(e.target.value)} />
      <div className={styles.end}>
        <p>
          {enquire.call} <a href={company.phoneHref}>{company.phoneLabel}</a>
        </p>
        <a className="agp-button" href={company.whatsapp(enquiryMessage(needs, typed))} target="_blank" rel="noopener">
          {enquire.send}
        </a>
      </div>
    </div>
  );
}

export function EnquireDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <dialog ref={ref} id={DIALOG} className={styles.dialog} aria-labelledby="enquire-title" onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className={styles.panel}>
        <div className={styles.head}>
          <h2 id="enquire-title" className="agp-say">{say(enquire.title)}</h2>
          <button type="button" onClick={() => ref.current?.close()}>
            {enquire.close}
          </button>
        </div>
        <Composer />
      </div>
    </dialog>
  );
}
