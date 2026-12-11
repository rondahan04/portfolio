import { projects, type Project } from "@/content/projects";
import { site, skills } from "@/content/site";

/**
 * JSON-LD identity for machine readers.
 *
 * A personal site's identity type is `Person`, not `Organization` - the thing
 * being described is one engineer, and `sameAs` is what lets a crawler tie
 * this domain to the GitHub and LinkedIn profiles carrying the same name.
 * Every value is read from `content/`, so the graph cannot drift from the page
 * rendered beside it.
 */

const PERSON_ID = `${site.url}/#person`;
const SITE_ID = `${site.url}/#website`;

function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is data, not markup; "<" is escaped so the
      // string can never close the script element early.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function SiteJsonLd() {
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: site.name,
    url: site.url,
    jobTitle: "Software Engineer",
    description: site.tagline,
    email: `mailto:${site.email}`,
    sameAs: [site.github, site.linkedin],
    address: { "@type": "PostalAddress", addressCountry: "IL" },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: site.education.school,
    },
    knowsAbout: skills.flatMap((group) => group.items),
    knowsLanguage: ["en", "he"],
    seeks: {
      "@type": "Demand",
      name: site.availability,
    },
    worksFor: site.experience.map((job) => {
      const d = "orgDetails" in job ? job.orgDetails : undefined;
      return {
        "@type": "Organization",
        name: job.org,
        ...(d
          ? {
              url: d.url,
              email: `mailto:${d.email}`,
              address: {
                "@type": "PostalAddress",
                addressLocality: d.locality,
                addressCountry: "IL",
              },
              parentOrganization: { "@type": "CollegeOrUniversity", name: d.parent },
              sameAs: d.sameAs,
            }
          : {}),
      };
    }),
  };

  const website = {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: site.url,
    name: `${site.name} - ${site.role}`,
    description: site.tagline,
    inLanguage: "en",
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };

  const profilePage = {
    "@type": "ProfilePage",
    "@id": `${site.url}/#profilepage`,
    url: site.url,
    name: `${site.name} - ${site.role}`,
    isPartOf: { "@id": SITE_ID },
    about: { "@id": PERSON_ID },
    mainEntity: { "@id": PERSON_ID },
    hasPart: projects.map((p) => ({
      "@type": "SoftwareSourceCode",
      "@id": `${site.url}/projects/${p.slug}#project`,
      name: p.title,
      url: `${site.url}/projects/${p.slug}`,
    })),
  };

  return <JsonLd data={{ "@context": "https://schema.org", "@graph": [person, website, profilePage] }} />;
}

export function ProjectJsonLd({ project }: { project: Project }) {
  const url = `${site.url}/projects/${project.slug}`;
  const repo = project.links?.find((l) => l.href.includes("github.com"))?.href;

  const work = {
    "@type": "SoftwareSourceCode",
    "@id": `${url}#project`,
    name: project.title,
    headline: project.tagline,
    description: project.summary,
    url,
    ...(repo ? { codeRepository: repo } : {}),
    programmingLanguage: project.stack.flatMap((s) => s.items),
    keywords: project.tags.join(", "),
    dateCreated: project.year,
    creativeWorkStatus: project.status ?? "Published",
    author: { "@id": PERSON_ID },
    isPartOf: { "@id": SITE_ID },
    ...(project.playHref || project.demo
      ? {
          workExample: {
            "@type": "WebApplication",
            name: `${project.title} - live`,
            url: project.demo?.href ?? `${site.url}${project.playHref}`,
            applicationCategory: "https://schema.org/WebApplication",
            operatingSystem: "Any (web browser)",
          },
        }
      : {}),
  };

  return <JsonLd data={{ "@context": "https://schema.org", "@graph": [work] }} />;
}
