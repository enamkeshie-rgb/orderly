import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@orderly/ui", "@orderly/database"],
};

export default nextConfig;
