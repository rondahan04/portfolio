import { site } from "@/content/site";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";

export const alt = `${site.name} - ${site.role}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function OpengraphImage() {
  return renderOgCard({
    eyebrow: "Portfolio",
    title: site.name,
    subtitle: site.role,
    body: site.tagline,
  });
}
