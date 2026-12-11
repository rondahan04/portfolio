import type { CSSProperties } from "react";
import {
  siC,
  siClaude,
  siDocker,
  siDotnet,
  siExpo,
  siFastapi,
  siFirebase,
  siFlask,
  siForgejo,
  siGit,
  siGithub,
  siGithubactions,
  siGnubash,
  siGradle,
  siCss,
  siHtml5,
  siJavascript,
  siJest,
  siKeras,
  siKubernetes,
  siLinux,
  siMediapipe,
  siMongodb,
  siN8n,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siNumpy,
  siOpencv,
  siOpenjdk,
  siPostgresql,
  siPytest,
  siPython,
  siReact,
  siRender,
  siScipy,
  siSqlite,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siUltralytics,
  siVercel,
  siVite,
  siXcode,
  type SimpleIcon,
} from "simple-icons";
import {
  Bot,
  Boxes,
  Languages,
  Network,
  RefreshCw,
  Theater,
  type LucideIcon,
} from "lucide-react";

/**
 * Name -> mark for the skills grid and the hero's technology row.
 *
 * Brand marks come from simple-icons (CC0). A few names have no brand mark
 * there - OpenAI, Playwright and C# were removed upstream, and concepts like
 * "REST APIs" have none - so those get a generic line icon instead. Anything
 * unmapped renders as a plain chip with no icon, which is a fine fallback.
 *
 * Marks are drawn in currentColor, not brand colours: twenty logos in twenty
 * colours fight the palette, and several (Next.js, Vercel, GitHub) are black
 * and would vanish on the dark ground.
 */
export const BRAND: Record<string, SimpleIcon> = {
  Python: siPython,
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  Java: siOpenjdk,
  C: siC,
  "C#": siDotnet,
  SQL: siPostgresql,
  Bash: siGnubash,
  HTML: siHtml5,
  CSS: siCss,
  React: siReact,
  "Next.js": siNextdotjs,
  "React Native": siReact,
  Expo: siExpo,
  "Tailwind CSS": siTailwindcss,
  Vite: siVite,
  "Node.js": siNodedotjs,
  FastAPI: siFastapi,
  Flask: siFlask,
  PostgreSQL: siPostgresql,
  Supabase: siSupabase,
  MongoDB: siMongodb,
  Firebase: siFirebase,
  SQLite: siSqlite,
  Docker: siDocker,
  Kubernetes: siKubernetes,
  "GitHub Actions": siGithubactions,
  NGINX: siNginx,
  Vercel: siVercel,
  Render: siRender,
  "Claude API": siClaude,
  OpenCV: siOpencv,
  YOLOv8: siUltralytics,
  MediaPipe: siMediapipe,
  Keras: siKeras,
  NumPy: siNumpy,
  SciPy: siScipy,
  Jest: siJest,
  pytest: siPytest,
  n8n: siN8n,
  Git: siGit,
  GitHub: siGithub,
  Forgejo: siForgejo,
  Linux: siLinux,
  Gradle: siGradle,
  Xcode: siXcode,
};

const GENERIC: Record<string, LucideIcon> = {
  "REST APIs": Network,
  Microservices: Boxes,
  "CI/CD": RefreshCw,
  "OpenAI API": Bot,
  Playwright: Theater,
  "English (fluent)": Languages,
  "Hebrew (fluent)": Languages,
};

export function hasTechIcon(name: string) {
  return name in BRAND || name in GENERIC;
}

export function TechIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  const brand = BRAND[name];
  if (brand) {
    // Drawn as a CSS mask over currentColor rather than an inline <svg>: the
    // skills grid has ~50 marks, and inlining their paths put ~75KB of markup
    // in the HTML (twice, counting the RSC payload) around ~4KB of text.
    // `.tech-mask` in globals.css applies the mask from this one variable.
    return (
      <span
        aria-hidden="true"
        className={`tech-mask ${className}`}
        style={{ "--mark": `url(/tech-icons/${brand.slug}.svg)` } as CSSProperties}
      />
    );
  }
  const Generic = GENERIC[name];
  if (Generic) return <Generic className={className} aria-hidden="true" strokeWidth={1.75} />;
  return null;
}
