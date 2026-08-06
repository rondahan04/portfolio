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
      // Shareable aliases for the home page's About and Contact sections.
      // Deliberately temporary (307): browsers cache a 308 indefinitely, so a
      // permanent one here would keep redirecting return visitors even if
      // these ever become real pages. The canonical URL stays "/" — the
      // sitemap lists the home page, not these.
      { source: "/about", destination: "/#about", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
    ];
  },
};

export default nextConfig;
