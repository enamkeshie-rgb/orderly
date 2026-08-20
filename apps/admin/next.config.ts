import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@orderly/ui", "@orderly/database", "@orderly/billing", "@orderly/validators"],
};

export default nextConfig;
