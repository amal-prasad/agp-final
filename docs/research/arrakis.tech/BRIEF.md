# arrakis.tech: what we studied (24 December 2026)

Inspiration for structure and motion from the Work section on. No words, pictures, fonts, logo or code were taken. Studied from "The real work happens in the field" to the end, at 1440 x 900 (every 230px) and 390 x 844 (every 260px). Frames: `desktop-1..3.jpg`, `mobile-1..2.jpg`.

Next.js page, 16,155px tall at 1440 x 900 (18 screens). Lenis smooth scroll. Pinning is plain `position: sticky` stages of `100svh` inside tall wrappers. Driver of everything below: **scroll**, not clicks or time.

| # | Scene | Pinned for | What happens | How it explains itself |
|---|---|---|---|---|
| 1 | "The real work…" photo | 1.7 screens | Dark photo is pinned. One sentence arrives word by word out of a blur, then drifts up. The photo sinks into black | One sentence, nothing else on screen |
| 2 | The line | (same pin) | A thin vertical line draws itself downward through the dark while a warm glow grows. It pulls the eye to the next sentence | The line says "keep going" |
| 3 | Three promises | (same pin) | Three outline shapes fly in from scattered places, at different sizes, then settle in one row. Their outlines finish drawing as the captions fade in | Loose pieces become an order |
| 4 | "On your site…" | no | The photo grows from about 85% to full size as it enters; three rows come out of a blur | Picture left, three short rows right |
| 5 | Statement | 0.9 screen | A pale grey sentence is pinned; words turn to ink one after another with the scroll | Reading speed is set by the visitor |
| 6 | Product panel | no | A dark rounded panel enters narrower than the page and widens to the full measure. Inside, six cards come up tilted and faded, then land square and fit together | One card, one picture, one line |
| 7 | Second statement | 0.9 screen | Same as 5 | |
| 8 | Industries | no | Cards rise one after another, the first one larger; sideways row with arrows | One word each |
| 9 | Footer banner | no | Banner grows to full width, headline out of a blur | |

On phones the same scenes stay pinned; the three shapes and six cards stack in one column and each lands on its own.

Weak spot: scenes 5 and 7 leave most of the screen empty for almost a full scroll. This client reads that as static, so we do not copy it.

## What we took

| Idea | Ours |
|---|---|
| Sticky stages, native positions | `Chapter.tsx`: every chapter is a pinned stage |
| Scattered pieces settle into an order | Untouch: questions fly into the phone. Janshakti: pieces of a newspaper page land in place |
| One picture and one line per step | `Work.tsx`: five steps and four steps |
| A line that leads to the next scene | The red thread in `FiveJobs.tsx` runs out sideways and opens the film |
| Words turn to ink one by one | Print clients at the end of Work |
| Panels that grow as they arrive | The film; the e-paper app around its page |
