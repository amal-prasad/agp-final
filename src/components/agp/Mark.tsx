import { cn } from "@/lib/utils";
import styles from "./primitives.module.css";

/** The line at the top of a chapter: what time it is in the story, and what this part is about. */
export function Mark({ time, topic, className }: { time?: string; topic: string; className?: string }) {
  return (
    <div className={cn(styles.mark, className)}>
      <span>{topic}</span>
      {time ? <span>{time}</span> : null}
    </div>
  );
}
