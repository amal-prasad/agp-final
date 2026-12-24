# AGP website: progress and decisions

Started 24 December 2026. Nothing is committed or published yet.

## Done

- Template set up in `D:\ai-website-cloner`, original remote removed.
- grail-app.com inspected at desktop and phone size: `docs/research/grail-app.com/BRIEF.md`.
- Script written: `docs/agp/SCRIPT.md`. Copy lives in `src/content/agp.ts`.
- Shared parts, opening scene (hero, unanswered message, phone), floating WhatsApp button with the story's time.
- Jobs and film sections; sample screens for six industries.
- Second round (24 Dec): still-life hero, and new industry, work and contact sections.
- Third round (24 Dec): copy cut to one line per idea with the key words heavy, pastel grounds, message box, clock removed from the floating button, launch films, real e-paper app picture, Websites row, red AGP at the bottom.
- Fourth round (24 Dec): dark grounds from "Already at work" to the footer. The message box is dark too when it is opened there.
- Fifth round (24 Dec): one text-colour system, new headline typeface, one button family, one-piece enquiry form, six industry pictures of one size and one setup, no keys, no red outside the logo, plum instead of brown. The film was recoloured to match. See `COLOUR.md`.

## Decisions

| Decision | Why |
|---|---|
| Story of one message from 11:47 pm to 9:10 am | Shows what the AI does instead of describing it, and is AGP's own idea, not Grail's |
| Pastel grounds that change per chapter, one dark night scene | Client, 24 Dec: full-screen red was "too harsh", then an all-white page was "monotonous" |
| Red only in the logo; key words are heavier and darker instead | Client, 24 Dec: "do not use red except for the logo" |
| Off-white `--paper` instead of white grounds: hero, five jobs, industries | Client, 24 Dec: "remove white", then the hero too |
| Five jobs as a timed list with sent ticks, each picture on its own pastel, no red line | Client, 24 Dec: "improve this section", "dont want the red line" |
| Dark from "Already at work" to the footer, in three steps of plum | Client, 24 Dec: wanted Grail's dark tone, then rejected the brown |
| Only Untouch Destination and Janshakti Ujala named as software clients | Client's answer |
| Print work is a short heritage note with print client names | Client's answer |
| Visitors type in a box on the page; sending opens WhatsApp 79997 87808 with the text ready | Client asked to text from the website itself. The site has no inbox or server, so WhatsApp still delivers. To deliver without it, choose an inbox or service first |
| Static export served by Cloudflare (`wrangler.jsonc`), no OpenNext adapter | Every page is static, and the adapter refuses Next 16.4 (needs 16.5.2 or newer), which failed the deploy. Docker sets `NEXT_OUTPUT=standalone` |
| Hero is one still life with one message | Client: the turning screens were "too busy", wanted something quiet like a photographed phone on a tray |
| Everything after the film rebuilt, far fewer words | Client: the page got worse from "By industry" on. Inspired by rejouice.com, see `docs/research/rejouice.com/BRIEF.md` |
| Pictures are our own 3D renders | One light, one camera, one set. Made in Blender with `scripts/agp-media/still/`, so any screen can be swapped and rendered again |
| Vertical launch film under 640 px, wide film above | Client, 24 Dec |
| No background video | Removed with the dark scenes; also keeps the page light to load |
| No Three.js, smooth-scroll or animation library | Speed on phones |

## How it was built

One lead session, three parallel section builders (jobs and film, industry desks, work and contact) and a separate session for pictures and video. Each owned its own files.

Scroll pace is one number, `PACE` in `src/components/agp/turns.ts` (1.35; higher is slower). Sections count in screens and do not need retuning.

## Checked on the production build, 24 December 2026

- Nine sizes from 320 x 568 to 2560 x 1440, plus phone sideways: no sideways overflow, no broken pictures, hero text never touches the message.
- Links (WhatsApp, phone, email, map), dragging and arrow keys on the industry row, film playback, reduced motion.
- Lighthouse phone test: speed 99, accessibility 100, best practices 100, SEO 100. First load 394 KB. Measured before the fifth round, which added a second typeface; measure again before publishing.
- The share image `public/agp/og.jpg` is a 1200 x 630 screenshot of the hero. Take it again if the hero changes.

## Open

- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real domain as a build variable in Cloudflare, so shared links show the picture
- [ ] Client: old site shows other contacts (+91 94795 25913, agpenterprises2019@gmail.com). Confirm the new ones replace them everywhere
- [ ] `public/agp/cards` and `public/agp/work` are only used to make the still-life pictures. Visitors never load them; move them out of `public/` when convenient
