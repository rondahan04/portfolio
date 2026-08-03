import { getProject, projects } from "@/content/projects";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";
import { site } from "@/content/site";

export const alt = "Project";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/* Without this the cards render on demand instead of at build time. */
export function generateStaticParams(): { slug: string }[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return renderOgCard({
      eyebrow: "Portfolio",
      title: site.name,
      subtitle: site.role,
      body: site.tagline,
    });
  }

  return renderOgCard({
    eyebrow: `${site.name} / Project`,
    title: project.title,
    subtitle: project.tagline,
    body: project.summary,
  });
}
