import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Browser tab icon, generated at build time.
 *
 * A blue tile with a dark R: the accent is the one colour on the site that is
 * genuinely distinctive, and it stays visible on both light and dark browser
 * chrome. A dark-on-dark mark would vanish into a dark tab strip, which is
 * what the scaffolded Next.js icon did.
 */

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  const semibold = await readFile(join(process.cwd(), "assets/Geist-SemiBold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#34d399",
          borderRadius: 7,
          color: "#070d0c",
          fontSize: 23,
          fontFamily: "Geist",
          // Optical centring: the R sits slightly high otherwise.
          paddingBottom: 2,
        }}
      >
        R
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Geist", data: semibold, weight: 600, style: "normal" }],
    },
  );
}
