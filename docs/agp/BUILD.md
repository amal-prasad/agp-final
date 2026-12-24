# AGP site: build brief

Read this first, then `src/content/agp.ts` (all copy) and `src/components/agp/*` (shared parts).

## What we are making

A one-page site for AGP Enterprises, Indore. It sells AI automation, CRMs and websites to owners of hospitals, schools, offices, travel companies and shops, most of them on a phone. One job: get them to message AGP.

**Idea: the night shift.** One customer message lands at 11:47 pm. The page follows what happens to it next. That is why chapters carry a time of day.

Structure and scroll craft come from grail-app.com (see `docs/research/grail-app.com/BRIEF.md`): floating 3D cards, one card falling into a phone, tilted paper sheets, giant type, an interactive picker. We never use its fonts, images, words, lavender or shields.

## Look

| Thing | Rule |
|---|---|
| Colour | **Off-white and pastel, then plum** (client, 24 Dec 2026). The full system, values and reasons are in `COLOUR.md`. A section sets `data-ground` and `agp.css` gives it `--ground`, `--ink`, `--soft`, `--line`, `--field` and `--button`; components never pick a colour. Ink is for the words that carry the point, soft for the words that lead up to it. **Red is only for the logo**, and only on light grounds: not on buttons, words, lines or in pictures we make. No brown, no glow, no colour gradients. WhatsApp bubbles may use `#d9fdd3`. Real product screens keep their own colours. |
| Chapter grounds | Hero off-white, message plum, answer peach, jobs off-white, film mint, industries off-white, Untouch plum, Janshakti and print deep plum, contact and footer plum black. The three darks must stay visibly different, or the page turn and the circle disappear |
| Headlines | One style, `.agp-say`: Newsreader, sentence case, soft lead at weight 380, ink point at 600 |
| Words | One short line per idea, everywhere. Put `**two stars**` in `agp.ts` around the words that carry the point; `say()` sets them heavy. Pictures do the talking |
| Type | Newsreader for headlines, service names and the wait counter. Archivo for everything you read or press. Body 1rem, small text at least 0.875rem. Never capitals |
| Buttons | One shape, `.agp-button`: a sent chat bubble. Set size only, never a new shape or colour |
| Lines | 1px `--line` for the edges of fields and chips. The timeline in Five jobs has thin rules between rows; nothing else does. No card grids, no shadows except under real "objects" (phone, floating screens). |
| Corners | Sheets use the Sheet radius, screens 12 to 16px, pills fully round |
| Icons | Avoid. If needed `lucide-react`, 1.75 stroke |

Not allowed: section eyebrows above headings (use `<Mark>` at the top of a chapter and nothing else), numbered labels, arrows in link text, invented numbers or claims, emoji, copy that is not in `src/content/agp.ts`.

## Shared parts (do not edit, ask the lead)

- `.agp-say` and `.agp-button`: headline and button styles in `agp.css`.
- `<Reveal>`: wrap a block to play its entrance once. Style with `:global([data-seen="false"]) .thing { … }`. Without JS everything is visible; keep it that way.
- `<Mark time topic>`: chapter line.
- `<Sheet className tilt>`: sheet that lands square on scroll.
- `useProgress(ref, "pin" | "enter" | "cross", cb)` and `span(p, a, b)`: scroll progress. In `cb` write `transform`, `opacity` or a CSS variable straight to the element. No React state per frame.
- Smooth on phones: scroll maths uses `screenHeight()` from that file, never `innerHeight` (it changes as the address bar slides away, and the page jumps). Anything big that moves with the scroll gets `will-change: transform`, or its shadow is painted again on every frame; not if it grows past its own size, that blurs it.
- `<EnquireLink>`: any "Message us" button. Opens the message box (`<Composer>` in `Enquire.tsx`).
- `say(text)`: turns `**words**` from the copy file into heavy type.
- `<Logo title className>`: wordmark in `currentColor`.
- Tokens: `src/app/agp.css`.

## Rules for sections

- One file pair per section: `src/components/agp/sections/<Name>.tsx` and `<Name>.module.css`, one named export `<Name>`. Touch nothing else.
- Styles in the CSS module, mobile first. Breakpoints 640, 900, 1200px. Side padding `var(--gutter)`.
- Use `svh`, never `vh`. A pinned stage and its wrapper are the exception: `lvh`, so its colour still reaches the bottom when a phone hides its address bar. Nothing may scroll sideways from 320px to 2560px. No pinned scene may hide content on a 360 x 640 screen.
- Animate only `transform` and `opacity`. `prefers-reduced-motion: reduce` shows the finished state.
- `"use client"` only where there is state or `useProgress`. No new dependencies.
- Images through `next/image` with real `width`/`height` and `sizes`; below the fold stays lazy. The site is a static export with no image server, so `getImageProps` gives no `srcSet`: use `.src` in a `<source>`.
- Real buttons and links, 44px touch targets, visible focus, labels on inputs, keyboard works.
- Contrast: body text 4.5:1. `--ink` and `--soft` pass on every ground.
- TypeScript strict, no `any`. Explain only what the code cannot.

## Checking your work

Dev server is already running at http://localhost:3000. Your section alone is at `/lab/<slug>`. Never start a server, never run `next build`, never commit.

Screenshots (prints page errors and `scrollWidth`; `scrollWidth` must equal the width you passed):

```
WAIT=1500 node "C:/Users/bened/AppData/Local/Temp/claude/s/081200621340/scratchpad/tools/cap.mjs" http://localhost:3000/lab/<slug> <your-out-dir> 1440 900 500 12
WAIT=1500 node "…/cap.mjs" http://localhost:3000/lab/<slug> <your-out-dir> 390 844 500 14
```

Look at the images with Read, fix what looks weak, look again. At least two rounds, at 1440, 768 and 360 wide. Then `npx eslint <your files>`.

Headlines wrap by themselves. After a text change, check the line breaks at 360, 768 and 1440 px and hold words together with `\u00a0` in `agp.ts`.
