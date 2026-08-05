import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Old React-embed play route → standalone full-viewport game.
      {
        source: "/projects/icy-tower/play",
        destination: "/games/icy-tower/index.html",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
