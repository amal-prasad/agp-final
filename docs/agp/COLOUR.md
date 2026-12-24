# Colour, type and buttons: what was chosen and why

Round of 24 December 2026. The client's words: text colours "not at all thoughtful", no red outside the logo, buttons "so bad", industries "not at all of same size". Then: dark from "Already at work" to the footer, and not brown.

No colour values came with the client's message. If they send some, change `--ink`, `--soft` and `--plum` in `src/app/agp.css`; everything else follows.

## The system

| Role | On the pastels and off-white | On the dark | Used for |
|---|---|---|---|
| Ink | `#36193a` aubergine | `#ffe8ea` pale blush | The words that carry the point, names, prices, button fill on light grounds |
| Soft | `#674e6a` | `#baa2bb` | The words that lead up to the point, body text, labels, notes |
| Button | aubergine, white text | blush `#ffdade`, plum text | One shape everywhere |
| Line | ink at 20% | the same | Edges of fields and chips |
| Logo | `#c40000` red | blush `#ffdade` | Red only where it reads well |

| Ground | Value | Where |
|---|---|---|
| Plum | `#2c1a36` | The night scene, Untouch Destination |
| Peach | `#ffddca` | The answer |
| Paper (off-white) | `#faf5f3` | Hero, five jobs, industries, the message box opened there |
| Mint | `#cceeda` | Film |
| Deep plum | `#1e1126` | Janshakti Ujala, print clients |
| Plum black | `#110816` | Enquiry, footer |

A section sets `data-ground`. `agp.css` gives that ground its ink, soft, line, field and button colours. Components never pick a colour themselves.

### Why these

- **One ink in two strengths.** Key words used to be red, so every headline had three colours. Now the lead-in is soft and the point is full ink and heavier. Emphasis comes from the rest stepping back.
- **Aubergine.** A purple so dark it reads as black, but warm enough to sit well on pink-tinted grounds. Pure black on pastel looks pasted on.
- **The page ends as it began, inside out.** It opens as aubergine on off-white and closes as blush on aubergine.
- **Not brown.** The first dark version was sampled from grail-app.com's bronze smoke. The client rejected it. Plum is the same depth without the brown, and it is flat: no glow.
- **Three steps of plum.** Each chapter opens on top of the one before. With one flat dark, the page turn and the circle would be invisible.
- **Off-white, not white.** Asked for by the client. Pure white is kept for what lies on the page (cards, bubbles, button text), so those now stand out from it. In code the ground is still called `data-ground="white"`.
- **No text shadow.** Three were tried on "Five jobs done." at 1440 and 360 px. The soft ones greyed the paper around the letters, the tight one blurred their edges. Depth comes from the pictures and from the current job's name growing by 12%.
- **Five jobs, five pastels.** Each picture has its own ground (blush, lilac, peach, mint, butter) at one lightness, so the pile shows how many jobs are done. The colours are set in `scripts/agp-media/jobs.html`.

### Contrast (WCAG, measured)

| Text | Lowest ratio | On |
|---|---|---|
| Ink, light grounds | 12.0 : 1 | blush |
| Soft, light grounds | 5.7 : 1 | blush |
| Ink, dark grounds | 13.8 : 1 | plum |
| Soft, dark grounds | 6.9 : 1 | plum |

Job names that are not the current one are 3.7 : 1 on paper. They are large text, where the minimum is 3 : 1.

The body-text minimum is 4.5 : 1.

### The logo

Red is well over 4.5 : 1 on off-white and stays in the hero. On the darks it is 2.6 to 3.1 : 1 and turns muddy, so the footer wordmark is blush.

## Type

- **Newsreader** for headlines, service names and the wait counter. It is a news typeface, and AGP came from print: newspapers are still one of the two client stories on the page.
- **Archivo** for everything you read or press.
- One headline style, `.agp-say`: sentence case, weight 380 for the lead, 600 for the point. It replaces two competing voices: stretched capitals and light sans.

Nine typefaces were set in the real headlines on blush, mint and dark before choosing. Source Serif and Bodoni at light weights faded in the soft colour. The sans faces looked like the old page.

## Buttons

One shape, `.agp-button`: a sent chat bubble, round on three corners and tight on the fourth. Every main button on the page sends a message, so it looks like one.

| State | What changes |
|---|---|
| Normal | 48 px high (44 in the header, 56 on the film), weight 560, no ring, no outline |
| Hover | one step lighter |
| Pressed | shrinks 3% |
| Keyboard focus | 2 px ring in ink, 3 px away |
| Topic under the mouse (chips) | ink text, faint fill |
| Topic chosen (chips) | full ink outline, ink text, stronger fill |

The floating button takes the colours of the section behind it: dark on the pastels, blush on the dark.

## Enquiry

One sheet with three rows on one left edge: what you need, your words, send. The chips read on from "I need". Only Send is filled, so it is the one thing to press.

## Industries

Six pictures, one size (4:5), one gap, one caption line: name on the left, what it does on the right. All six are the same photograph in different clothes: device in the same place at the same tilt, one kind of object beside it, the same light. The grounds are one pastel strength, with only the hue changing.

## What the research showed

### Measured on live sites, 24 December 2026

Text colours were read from the first screens of each page and weighted by how much text uses them.

| Site | Text | Main button |
|---|---|---|
| [Wise](https://wise.com) | deep green `#163300` on green | same deep green, 48 px, weight 600 |
| [Klarna](https://www.klarna.com/international/) | aubergine `#0b051d`, 74% of text | 42 px, 500 |
| [Headspace](https://www.headspace.com) | `#2d2c2b`, `#44423f` | 48 px, 700 |
| [Mercury](https://mercury.com) (dark) | only `#ededf3` and `#c3c3cc` | 40 px, 420 |
| [Linear](https://linear.app) (dark) | `#f7f8f8` stepping down to greys | |
| [Typeform](https://www.typeform.com) | `#2a222b`, a purple near-black | 40 to 48 px, 400 |
| [Grail](https://grail-app.com/) (dark) | white, white at 50% | 44 px pill, 600 |
| [Apple](https://www.apple.com/in/) | | 44 px, 400 |
| [Shopify](https://www.shopify.com/in) | | 44 to 56 px, 550 |
| [Attio](https://attio.com) | | radius 10, 500 |

What they share:
- Two text colours carry a page, sometimes three.
- Near-blacks are tinted towards the brand.
- Buttons are 40 to 50 px high, weight 400 to 600, almost never with a ring or a big shadow. AGP's was 54 px, weight 700, with both.

### Guidance read

- Buttons need clear normal, hover, focus and pressed states, and focus should be an outline, not only a colour change: [NN/g, button states](https://www.nngroup.com/articles/button-states-communicate-interaction/)
- Pictures in a list should share background, angle, lighting and scale: [NN/g, listing photos](https://www.nngroup.com/articles/product-photos-listing-pages/)
- A cut-off card is a strong sign that a row continues; dots are weak: [NN/g, mobile carousels](https://www.nngroup.com/articles/mobile-carousels/)
- On dark: not pure black, not pure white, calmer accents, lighter surfaces for what sits higher: [Google, Material dark theme](https://codelabs.developers.google.com/codelabs/design-material-darktheme)
- Contrast minimums: [web.dev](https://web.dev/articles/color-and-contrast-accessibility)
