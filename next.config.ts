import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this app to avoid picking up the parent lockfile
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
