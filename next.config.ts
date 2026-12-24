import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is static, so the build is plain files in out/ for Cloudflare (wrangler.jsonc). Docker still needs the server.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : "export",
  // No image server on a static host. The pictures in public/agp are already small webp files.
  images: { unoptimized: true },
};

export default nextConfig;
