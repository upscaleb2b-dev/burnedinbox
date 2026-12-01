import type { NextConfig } from "next";
import { SUPERSEDED } from "./lib/superseded";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.burnedinbox.com" }],
        destination: "https://burnedinbox.com/:path*",
        permanent: true,
      },
      ...Object.entries(SUPERSEDED).map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
};

export default nextConfig;
