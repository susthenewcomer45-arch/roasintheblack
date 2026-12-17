import type { NextConfig } from "next";
import legacyRedirects from "./legacy-redirects.json";

// The site used to be an ad ROAS (return on ad spend) blog. Every old URL gets a
// permanent 301 to the closest page on the new subject. Map: legacy-redirects.json.
const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...legacyRedirects.map((r) => ({ source: r.from, destination: r.to, statusCode: 301 as const })),
      { source: "/privacy", destination: "/privacy-policy", statusCode: 301 as const },
      { source: "/benchmarks", destination: "/", statusCode: 301 as const },
      { source: "/benchmarks/:path*", destination: "/", statusCode: 301 as const },
    ];
  },
};

export default nextConfig;
