// node scripts/agp-media/render.mjs <page.html> [id ...]
// Screenshots every [data-out] element at 2x, resizes to data-w x data-h and encodes under data-max KB.
// Env: PW_TOOLS = folder with playwright-core installed, SCRATCH = folder for intermediate PNGs.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../public/agp");
const scratch = process.env.SCRATCH || path.join(os.tmpdir(), "agp-media");
fs.mkdirSync(scratch, { recursive: true });

function chromiumLaunch() {
  const tools = process.env.PW_TOOLS || "C:/Users/bened/AppData/Local/Temp/claude/s/081200621340/scratchpad/tools";
  const { chromium } = createRequire(`${tools}/package.json`)("playwright-core");
  const root = `${process.env.LOCALAPPDATA}/ms-playwright`;
  const dir = fs.readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell")).sort().pop();
  return chromium.launch({
    executablePath: `${root}/${dir}/chrome-headless-shell-win64/chrome-headless-shell.exe`,
    args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"],
  });
}

const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });

export function encode(png, file, w, h, maxKB) {
  const vf = `scale=${w}:${h}:flags=lanczos`;
  const fits = () => fs.statSync(file).size < maxKB * 1000;
  if (file.endsWith(".png")) {
    ff(["-i", png, "-vf", vf, "-compression_level", "100", "-pred", "mixed", file]);
    if (fits()) return "png";
    ff(["-i", png, "-filter_complex", `${vf},split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=none`, file]);
    if (fits()) return "png pal8";
  } else {
    ff(["-i", png, "-vf", vf, "-c:v", "libwebp", "-lossless", "1", "-compression_level", "6", file]);
    if (fits()) return "lossless";
    for (let q = 92; q >= 50; q -= 4) {
      ff(["-i", png, "-vf", vf, "-c:v", "libwebp", "-quality", String(q), "-compression_level", "6", file]);
      if (fits()) return `q${q}`;
    }
  }
  throw new Error(`${file} will not fit ${maxKB} KB`);
}

if (path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [page, ...only] = process.argv.slice(2);
  const browser = await chromiumLaunch();
  const tab = await browser.newPage({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  tab.on("pageerror", (e) => errors.push(e.message));
  tab.on("requestfailed", (r) => errors.push(`failed ${r.url()}`));
  await tab.goto(pathToFileURL(path.resolve(here, page)).href, { waitUntil: "networkidle" });
  const check = await tab.evaluate(async () => {
    await document.fonts.ready;
    const loaded = new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "")));
    const wanted = (document.querySelector('meta[name="fonts"]')?.content ?? "").split("|").filter(Boolean);
    const small = [];
    for (const card of document.querySelectorAll("[data-min-font]")) {
      const min = +card.dataset.minFont;
      const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const text = n.textContent.trim();
        if (text && parseFloat(getComputedStyle(n.parentElement).fontSize) < min) small.push(`${card.id}: ${text}`);
      }
    }
    return { missing: wanted.filter((f) => !loaded.has(f)), small };
  });
  if (check.missing.length) throw new Error(`fonts not loaded: ${check.missing.join(", ")}`);
  if (check.small.length) throw new Error(`text under the minimum size:\n${check.small.join("\n")}`);
  for (const el of await tab.$$("[data-out]")) {
    const d = await el.evaluate((n) => ({ id: n.id, ...n.dataset }));
    if (only.length && !only.includes(d.id)) continue;
    const png = path.join(scratch, `${d.id}@2x.png`);
    await el.screenshot({ path: png });
    const file = path.join(out, d.out);
    const how = encode(png, file, +d.w, +d.h, +d.max);
    console.log(d.out, `${(fs.statSync(file).size / 1000).toFixed(1)} KB`, how);
  }
  if (errors.length) console.log("errors", errors);
  await browser.close();
}
