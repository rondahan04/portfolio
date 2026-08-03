import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Home-screen icon for iOS. Same mark as the tab icon, scaled up.
 *
 * No border radius here on purpose: iOS applies its own mask, and a rounded
 * source ends up double-rounded with pale corners.
 */

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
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
          background: "#7c9aff",
          color: "#08090c",
          fontSize: 126,
          fontFamily: "Geist",
          paddingBottom: 10,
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
