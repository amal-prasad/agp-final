// Product captures -> public/agp/work/*.webp. Run: node scripts/agp-media/work.mjs [name ...]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { encode } from "./render.mjs";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/agp/work");
const scratch = process.env.SCRATCH || path.join(os.tmpdir(), "agp-media");
fs.mkdirSync(scratch, { recursive: true });
const shots = process.env.CRM_SHOTS || "D:/agent-video-toolkit/projects/untouch-crm-demo/public/shots";
const epaper = process.env.EPAPER_SHOT || "D:/epaper/demos/studio-home/front.png"; // the e-paper studio with the Janshakti front page

const home = process.env.EPAPER_HOME || "D:/epaper/demos/studio-home/home.png";
const here = path.dirname(fileURLToPath(import.meta.url));

const box = (x, y, w, h, color) => `drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=${color}:t=fill`;

const jobs = [
  { name: "untouch-inbox", src: `${shots}/m-inbox.png`, vf: ["crop=1170:2340:0:0"], w: 780, h: 1560, max: 90 },
  { name: "untouch-needs", src: `${shots}/m-needs.png`, vf: ["crop=1170:2340:0:0"], w: 780, h: 1560, max: 90 },
  {
    name: "untouch-stats",
    src: `${shots}/d-stats.png`,
    // the white box removes the next card's heading, which the crop would slice in half
    vf: ["crop=1600:1000:685:0", box(70, 948, 420, 52, "white")],
    w: 1600,
    h: 1000,
    max: 110,
  },
  {
    name: "janshakti-epaper",
    src: epaper,
    // masthead and stories; stops before the empty half-page ad
    vf: ["crop=1400:882:0:0"],
    w: 1400,
    h: 882,
    max: 110,
  },
  // ---- The Work chapter (src/components/agp/sections/Work.tsx) ----
  {
    name: "untouch-chat",
    src: `${shots}/m-chat.png`,
    // two parts of one sample chat; the messages with a price and the card with a phone number are left out
    vf: ["split[a][b];[a]crop=1074:735:48:1740[x];[b]crop=1074:570:48:3102[y];[x][y]vstack"],
    w: 806,
    h: 978,
    max: 60,
  },
  { name: "untouch-leads", src: `${shots}/d-stats.png`, vf: ["crop=1472:580:752:328"], w: 1180, h: 465, max: 40 },
  { name: "untouch-ads", src: `${shots}/d-stats.png`, vf: ["crop=1472:450:752:2146"], w: 1180, h: 361, max: 40 },
  // the front page down to the hairline above the empty ad: alone, and in the app around it. Same scale, so they line up.
  { name: "janshakti-page", src: epaper, vf: ["crop=696:494:332:266"], w: 696, h: 494, max: 110 },
  { name: "janshakti-app", src: epaper, vf: ["crop=1400:760:0:0"], w: 1400, h: 760, max: 110 },
  { name: "janshakti-paste", src: home, vf: ["crop=688:498:97:557"], w: 688, h: 498, max: 40 },
  // health page of janshaktiujala.in at phone size, 24 Dec 2026: no photos of politicians
  { name: "janshakti-site", src: `${here}/janshakti-health.png`, vf: ["crop=780:2560:0:0"], w: 780, h: 2560, max: 150 },
];

const only = process.argv.slice(2);
for (const j of jobs.filter((x) => !only.length || only.includes(x.name))) {
  const png = path.join(scratch, `${j.name}.png`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", j.src, "-vf", j.vf.join(","), "-frames:v", "1", png]);
  const file = path.join(out, `${j.name}.webp`);
  const how = encode(png, file, j.w, j.h, j.max);
  console.log(j.name, `${(fs.statSync(file).size / 1000).toFixed(1)} KB`, how);
}
