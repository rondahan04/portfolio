import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The raw game frame under /games/ is an iframe payload, not a page: no
      // header, no footer, no way back to the site. Anything that points a
      // person at it lands them in a dead end, so both aliases go to the
      // project page's embed instead — same game, with the site around it and
      // a Close button.
      //
      // Only the bare directory path is redirected. /games/icy-tower/index.html
      // is left alone because that is what the embed's iframe loads, and the
      // trailing-slash form needs no rule of its own — Next normalises it to
      // the bare path first, which then matches below.
      //
      // Temporary (307) on both, for the reason the About/Contact pair gives:
      // /projects/icy-tower/play used to be a 308 pointing at the raw frame,
      // and anyone whose browser cached that is stuck with it. Not repeating
      // the mistake on a destination that has already moved once.
      {
        source: "/projects/icy-tower/play",
        destination: "/projects/icy-tower#play",
        permanent: false,
      },
      { source: "/games/icy-tower", destination: "/projects/icy-tower#play", permanent: false },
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
