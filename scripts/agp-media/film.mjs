// Launch films, posters and captions -> public/agp/film/. Run: node scripts/agp-media/film.mjs
// The 1080p cuts sit in film/ (not in git). To render them again: apply film/no-red.patch to the film project, render
// Launch and LaunchV there with Remotion, and add the voice from the old cuts in D:/Downloads.
// Both cuts share one voice track. The lines and their timing come from the film's own project.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../public/agp/film");
const project = process.env.FILM_PROJECT || "D:/agent-video-toolkit/projects/untouch-crm-demo";
const masters = process.env.FILM_DIR || path.join(here, "film"); // the recoloured 1080p cuts; the ones in D:/Downloads still have the red
const ff = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });
const only = process.argv[2]; // "captions" or "posters" skips the slow encode

const cuts = [
  { source: `${masters}/agp-launch-film.mp4`, video: "agp-launch-720.mp4", poster: "launch-wide.webp", scale: "scale=1280:-2" },
  { source: `${masters}/agp-launch-story-vertical.mp4`, video: "agp-launch-tall-720.mp4", poster: "launch-tall.webp", scale: "scale=720:-2" },
];
for (const c of cuts) {
  if (!only) ff("-i", c.source, "-vf", `${c.scale}:out_range=tv,format=yuv420p`, "-color_range", "tv", "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-c:a", "aac", "-b:a", "112k", "-movflags", "+faststart", path.join(out, c.video));
  if (only !== "captions") ff("-ss", "22.8", "-i", c.source, "-frames:v", "1", "-vf", c.scale, "-c:v", "libwebp", "-quality", "86", path.join(out, c.poster));
}

const lines = fs.readFileSync(`${project}/voice/bright.txt`, "utf8").trim().split(/\r?\n/).map((l) => l.replace("A G P", "AGP"));
const { q } = JSON.parse(fs.readFileSync(`${project}/src/film/bright.json`, "utf8"));
if (lines.length !== q.length) throw new Error("voice lines and timings do not match");
const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
fs.writeFileSync(path.join(out, "captions.vtt"), `WEBVTT\n\n${lines.map((l, i) => `${stamp(q[i][0])} --> ${stamp(q[i][1])}\n${l}\n`).join("\n")}`);
