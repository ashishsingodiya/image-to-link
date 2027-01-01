import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@imglink/api",
    "@imglink/db",
    "@imglink/services",
    "@imglink/shared",
    "@imglink/ui",
  ],
};

export default nextConfig;
