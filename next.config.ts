import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep local startup from modifying our committed project instructions.
  agentRules: false,
};

export default nextConfig;
