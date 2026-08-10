import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // The game under /games/ is an iframe payload rather than a page — it has
    // no header, no footer and no way back to the site. Indexing it would drop
    // arrivals into a dead end, so crawlers are pointed at the project page
    // that embeds it. Only affects crawlers; the embed still loads the frame.
    rules: { userAgent: "*", allow: "/", disallow: "/games/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
