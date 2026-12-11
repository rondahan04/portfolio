import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { SiteBackdrop } from "@/components/site-backdrop";
import { Geist, Geist_Mono } from "next/font/google";
import { site, skills } from "@/content/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WebMcpTools } from "@/components/webmcp-tools";
import { projects } from "@/content/projects";
import { AGENT_ROUTES } from "@/lib/agent-content";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** What the WebMCP search_site tool matches on, beyond title and summary. */
function keywordsFor(path: string): string {
  if (path === "/") return skills.flatMap((g) => g.items).join(" ");
  const project = projects.find((p) => `/projects/${p.slug}` === path);
  return project ? [...project.tags, ...project.stack.flatMap((s) => s.items)].join(" ") : "";
}

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - ${site.role}`,
    template: `%s - ${site.name}`,
  },
  description: site.tagline,
  authors: [{ name: site.name, url: site.github }],
  // Emits <link rel="canonical">. Without it the apex and www versions of a
  // page look like two documents to a crawler.
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} - ${site.role}`,
    description: site.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} - ${site.role}`,
    description: site.tagline,
  },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#08090c" },
  ],
};

/**
 * Resolves the theme before the first paint, so there is no flash of the wrong
 * palette. Runs synchronously in <head>: a saved choice wins, otherwise the OS
 * preference. Always writes an explicit value, which keeps the CSS to two
 * concrete states instead of a media query plus an override.
 */
const THEME_BOOT_SCRIPT = `
(function () {
  try {
    var saved = localStorage.getItem('theme');
    var theme = saved === 'light' || saved === 'dark'
      ? saved
      : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      // The boot script writes data-theme before React sees the document, so
      // the server markup and the client markup differ here by design.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {/* beforeInteractive lands this in <head> and runs it ahead of
            hydration, which is what keeps the palette from flashing. A raw
            <script> element here would work on first load but React 19 warns
            about it, and it would go dead on client-side navigation. */}
        <Script
          id="theme-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }}
        />
        <SiteBackdrop />
        {/* Not #main: that wraps the whole page, so skipping to it moves
            nothing. #work is the first thing a keyboard or screen-reader user
            is actually trying to reach. Project pages have no #work, so the
            browser falls back to the document top - also correct there, since
            those pages open on their own content. */}
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="relative z-[1] flex-1">
          {children}
        </main>
        <SiteFooter />
        <WebMcpTools
          projects={projects.map((p) => ({ slug: p.slug, title: p.title }))}
          pages={AGENT_ROUTES.map(({ path, title, note }) => ({ path, title, note, keywords: keywordsFor(path) }))}
        />
      </body>
    </html>
  );
}
