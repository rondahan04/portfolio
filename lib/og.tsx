import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/content/site";

/**
 * Shared renderer for every Open Graph card, so the site card and the
 * per-project cards cannot drift apart.
 *
 * Satori (what ImageResponse runs on) supports a subset of CSS: flexbox only,
 * no grid, and any element with more than one child needs an explicit
 * display value. Layout here is deliberately plain for that reason.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

async function loadFonts() {
  const [regular, semibold] = await Promise.all([
    readFile(join(process.cwd(), "assets/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Geist-SemiBold.ttf")),
  ]);
  return [
    { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Geist", data: semibold, weight: 600 as const, style: "normal" as const },
  ];
}

export async function renderOgCard({
  eyebrow,
  title,
  subtitle,
  body,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  body?: string;
}) {
  const fonts = await loadFonts();

  // Long project titles need to come down a step or they wrap to three lines.
  const titleSize = title.length > 34 ? 68 : title.length > 22 ? 84 : 100;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#070d0c",
          fontFamily: "Geist",
          padding: 72,
          // Accent rule down the left edge, the one bit of colour.
          borderLeft: "12px solid #34d399",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 24,
              color: "#8aa19a",
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: titleSize,
              fontWeight: 600,
              color: "#e6efec",
              lineHeight: 1.05,
              letterSpacing: -3,
            }}
          >
            {title}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 20,
              fontSize: 36,
              color: "#34d399",
              lineHeight: 1.25,
            }}
          >
            {subtitle}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {body ? (
            <div
              style={{
                display: "flex",
                fontSize: 26,
                color: "#b5c6c0",
                lineHeight: 1.45,
                maxWidth: 940,
              }}
            >
              {body}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 24,
              color: "#8aa19a",
            }}
          >
            {site.url.replace("https://", "")}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
