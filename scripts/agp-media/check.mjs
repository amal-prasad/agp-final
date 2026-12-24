// Fails if any file in the media kit breaks its spec. Run: node scripts/agp-media/check.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/agp");
const spec = [
  ...["clinic", "school", "travel", "jewellery", "property", "salon", "cafe", "news", "inbox", "stats", "invoice", "factory"].map((n) => [`cards/${n}.webp`, 480, 672, 35]),
  ...["assistant", "crm", "followup", "website", "reports"].map((n) => [`jobs/${n}.webp`, 960, 640, 45]),
  ["work/untouch-inbox.webp", 780, 1560, 90],
  ["work/untouch-needs.webp", 780, 1560, 90],
  ["work/untouch-stats.webp", 1600, 1000, 110],
  ["work/janshakti-epaper.webp", 1400, 882, 110],
  ["film/agp-launch-720.mp4", 1280, 720, 6000],
  ["film/agp-launch-tall-720.mp4", 720, 1280, 6000],
  ["film/launch-wide.webp", 1280, 720, 60],
  ["film/launch-tall.webp", 720, 1280, 60],
  ["og.jpg", 1200, 630, 200],
];
const probe = (f) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", f]));

for (const [name, w, h, kb] of spec) {
  const file = path.join(root, name);
  const bytes = fs.statSync(file).size;
  const video = probe(file).streams.find((s) => s.codec_type === "video");
  assert.equal(`${video.width}x${video.height}`, `${w}x${h}`, name);
  assert.ok(bytes < kb * 1000, `${name} is ${bytes} bytes`);
  console.log(name.padEnd(30), `${w}x${h}`.padEnd(10), `${(bytes / 1000).toFixed(1)} KB`);
}

const faststart = (f) => {
  const b = fs.readFileSync(path.join(root, f));
  return b.indexOf("moov") < b.indexOf("mdat");
};
for (const [name, codec, seconds, audio] of [["film/agp-launch-720.mp4", "h264", 49.77, true], ["film/agp-launch-tall-720.mp4", "h264", 49.77, true]]) {
  const info = probe(path.join(root, name));
  const video = info.streams.find((s) => s.codec_type === "video");
  assert.equal(video.codec_name, codec, name);
  assert.equal(video.pix_fmt, "yuv420p", name);
  assert.equal(info.streams.some((s) => s.codec_type === "audio"), audio, `${name} audio`);
  assert.ok(Math.abs(+info.format.duration - seconds) < 0.1, `${name} lasts ${info.format.duration}`);
  if (name.endsWith("mp4")) assert.ok(faststart(name), `${name} faststart`);
}
assert.match(fs.readFileSync(path.join(root, "film/captions.vtt"), "utf8"), /^WEBVTT\n\n00:00:00\.\d{3} --> /);

const pixel = (f) => execFileSync("ffmpeg", ["-v", "error", "-i", path.join(root, f), "-vf", "format=rgb24,crop=1:1:4:4", "-f", "rawvideo", "-"]).toString("hex");
console.log("ground colours: og", pixel("og.jpg"), "jobs", ["assistant", "crm", "followup", "website", "reports"].map((n) => pixel(`jobs/${n}.webp`)).join(" "));
console.log("all checks passed");
