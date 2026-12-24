@AGENTS.md

# This repo is now the AGP Enterprises website

The template above was used once: the scroll structure of grail-app.com, rebuilt with AGP's own story, words, brand and screens. AGP rules below win over the template's "pixel-perfect emulation" rules.

- **Read first:** `docs/agp/BUILD.md` (look and code rules), `docs/agp/PROGRESS.md` (what is done, decisions, what is open).
- **All words** live in `src/content/agp.ts`. `docs/agp/SCRIPT.md` is the readable version and lists the source of every claim. Change both together.
- **Page:** `src/app/page.tsx` puts together `src/components/agp/sections/*`. Shared parts are in `src/components/agp/`.
- **Pictures and video:** `public/agp/`. Sources and render scripts are in `scripts/agp-media/`.

Rules that are easy to break:
- Only Untouch Destination and Janshakti Ujala may be named as software clients. Never show their real customers, prices or phone numbers.
- Pastel and off-white (`--paper`) grounds down to the industries, never pure white (client feedback), then dark from "Already at work" to the footer: warm brown smoke, then black, as on grail-app.com. Never a section filled with red. Red is for the logo, buttons and key words (client feedback).
- A dark section is `<Chapter dark>`, which swaps the colour tokens (`[data-dark]` in `agp.css`). Use `--key`, `--surface` and `--on-ink`, not `--red` or `--white`, for anything that must work on both.
- No made-up numbers, reviews or savings.
- The hero message is placed on the phone in the picture by numbers in `Opening.tsx` (`PHOTO`, `TILT`). They match `PHONE`, `VIEW` and `TILT` in `scripts/agp-media/still/scene.py`. Change both or the message slides off the phone.
- Render pictures again with `bash scripts/agp-media/still/render.sh <work dir> <scene>`.
- No new animation library. Scroll work goes through `src/hooks/useProgress.ts`; animate `transform`, `opacity` or a CSS variable, with no React state per frame.
- Headline sizes in `agp.ts` are measured. After changing a headline, re-measure its `stretch` and `cqw` values so the line still fills its width.
- Check 360, 768 and 1440 px wide, and reduced motion, after every visual change.
