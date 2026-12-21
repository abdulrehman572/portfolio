import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/*": [
      "./worker/admin.html",
      "./worker/login.html",
      "./worker/studio.js",
      "./worker/studio.css",
    ],
  },
};

export default nextConfig;
