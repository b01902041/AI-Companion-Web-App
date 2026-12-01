import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep local startup from modifying our committed project instructions.
  agentRules: false,
  outputFileTracingIncludes: { "/api/guest/character": ["./public/art/bear.webp", "./public/art/star-bunny.webp", "./public/art/pistachio.webp"], "/api/character": ["./public/art/bear.webp", "./public/art/star-bunny.webp", "./public/art/pistachio.webp"] },
  distDir: process.env.NEXT_DIST_DIR || ".next",
  typescript: { tsconfigPath: process.env.NEXT_TEST_TSCONFIG || "tsconfig.json" },
};

export default nextConfig;
