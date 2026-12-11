export const site = {
  name: "Ron Dahan",
  role: "SDE",
  location: "Israel",
  email: "ron.dahan04@gmail.com",
  /**
   * Split so the number never appears as one contiguous string in the served
   * HTML or the JS bundle. The WhatsApp button joins these at click time.
   *
   * This is not real secrecy: anyone who opens devtools or runs the JS gets
   * the number. It only defeats the naive scrapers that regex a page for
   * phone numbers and wa.me links, which is the volume of the problem.
   */
  phoneParts: ["972", "54", "454", "9482"],
  github: "https://github.com/rondahan04",
  githubHandle: "rondahan04",
  /**
   * Recruiters cross-reference site, LinkedIn and CV, and treat a missing or
   * mismatched one as a filter. The CV already carries this URL, so leaving it
   * off the site only made the two disagree.
   */
  linkedin: "https://www.linkedin.com/in/rondahan04",
  linkedinHandle: "rondahan04",
  /**
   * Canonical origin. Must match what the host actually serves: Vercel
   * redirects the apex to www, so www is canonical and metadataBase has to
   * agree or every absolute metadata URL points at a 308.
   */
  url: "https://www.rondahan.com",
  /**
   * Public path to the CV, e.g. "/ron-dahan-cv.pdf" once the file is in
   * /public. Null renders a "TBA" chip in the About section instead of a
   * dead link.
   */
  cvHref: "/ron-dahan-cv.pdf" as string | null,
  /**
   * What the opening chip claims, and what the contact section repeats. Kept
   * here so the two cannot drift apart, and so it stays in step with the CV,
   * which asks for a student software engineering position. A recruiter
   * sourcing for internships has to be able to qualify this in one line
   * without opening the PDF.
   */
  availability: "Open to SDE internships & student roles",
  tagline:
    "I build systems that survive contact with the real world - flaky sites, noisy video, unreliable APIs.",
  /**
   * The facts a recruiter screens on and the site had nowhere to say: what
   * this is and when it started. Dates match the CV exactly - a mismatch
   * between the two is worse than either one alone. No graduation date, on
   * the user's call (2026-12-10); the CV does not give one either.
   */
  education: {
    degree: "B.Sc. Computer Science",
    school: "Reichman University",
    period: "10/2024 - present",
    detail:
      "GPA 85 · OOP in .NET & C# (98), Digital Systems / Nand2Tetris (95), Operating Systems (93)",
  },
  /**
   * Newest first. Mirrors the CV's Experience section entry for entry - the
   * IDF role came off both together (2026-11-10).
   */
  experience: [
    {
      role: "Software Developer",
      org: "Code4Good",
      orgNote: "volunteer program",
      // Public details from https://code4good.app/ (2026-12-11), used only in
      // the JSON-LD. A Reichman University program, hence Herzliya.
      orgDetails: {
        url: "https://code4good.app/",
        email: "code4good.idc@gmail.com",
        locality: "Herzliya",
        parent: "Reichman University",
        sameAs: [
          "https://www.linkedin.com/company/76635916",
          "https://www.instagram.com/code4good_il/",
        ],
      },
      period: "03/2026 - present",
      detail:
        "Computer vision pipeline using SIFT feature matching and CLIPSeg for automated image segmentation and shoreline detection on an environmental research image database. Wrapped the models in a GUI so research institute staff could analyze images without machine learning knowledge.",
    },
  ],
  intro: [
    "I'm a software engineer who likes the messy half of the problem: the retailer that blocks your scraper, the video with a scoreboard you have to read with OCR, the API that times out before your job finishes.",
    "Most of what's here started as a question I couldn't answer by reading. Can a genetic algorithm learn to play a platformer? Can you get a usable price comparison out of four websites that don't want to give you one? Each one turned into something that runs.",
  ],
} as const;

export type SkillGroup = {
  label: string;
  items: string[];
};

/**
 * The toolkit, grouped the way the skills section draws it. Sourced from the
 * CV, the languages and manifests across github.com/rondahan04 (Flask +
 * MongoDB + NGINX microservices under Docker Compose in cloud-hw2-gym, GitHub
 * Actions CI on PlantAI), plus REST APIs, Docker, Kubernetes, microservices
 * and CI/CD added on the user's word (2026-12-11).
 *
 * Plain names: components/tech-icon.tsx maps a name to its mark, and the
 * Markdown, llms.txt and JSON-LD variants read the same strings.
 */
export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Java", "C", "C#", "SQL", "Bash", "HTML", "CSS"],
  },
  {
    label: "Frontend & mobile",
    items: ["React", "Next.js", "React Native", "Expo", "Tailwind CSS", "Vite"],
  },
  {
    label: "Backend & APIs",
    items: ["Node.js", "FastAPI", "Flask", "REST APIs", "Microservices"],
  },
  {
    label: "Databases",
    items: ["PostgreSQL", "Supabase", "MongoDB", "Firebase", "SQLite"],
  },
  {
    label: "DevOps & cloud",
    items: ["Docker", "Kubernetes", "CI/CD", "GitHub Actions", "NGINX", "Vercel", "Render"],
  },
  {
    label: "AI & computer vision",
    items: ["Claude API", "OpenAI API", "OpenCV", "YOLOv8", "MediaPipe", "Keras", "NumPy", "SciPy"],
  },
  {
    label: "Testing & automation",
    items: ["Jest", "pytest", "Playwright", "n8n"],
  },
  {
    label: "Tools",
    items: ["Git", "GitHub", "Forgejo", "Linux", "Xcode", "Gradle"],
  },
  {
    label: "Spoken languages",
    items: ["English (fluent)", "Hebrew (fluent)"],
  },
];
