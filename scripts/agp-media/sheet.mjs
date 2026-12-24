// node scripts/agp-media/sheet.mjs out.png cols cellW cellH bg img...   (contact sheet for review)
import { execFileSync } from "node:child_process";

const [out, cols, w, h, bg, ...files] = process.argv.slice(2);
const pad = 14;
const inputs = files.flatMap((f) => ["-i", f]);
const cells = files
  .map((_, i) => `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${+w + pad}:${+h + pad}:(ow-iw)/2:(oh-ih)/2:${bg},setsar=1,format=rgb24[v${i}]`)
  .join(";");
const layout = files.map((_, i) => `${(i % cols) * (+w + pad)}_${Math.floor(i / cols) * (+h + pad)}`).join("|");
const graph =
  files.length === 1
    ? cells.replace("[v0]", "")
    : `${cells};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${files.length}:fill=${bg}:layout=${layout}`;
execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", graph, "-frames:v", "1", out], {
  stdio: ["ignore", "inherit", "inherit"],
});
