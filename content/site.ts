export const site = {
  name: "Ron Dahan",
  role: "Full-Stack Engineer",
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
  cvHref: null as string | null,
  tagline:
    "I build systems that survive contact with the real world - flaky sites, noisy video, unreliable APIs.",
  intro: [
    "I'm a software engineer who likes the messy half of the problem: the retailer that blocks your scraper, the video with a scoreboard you have to read with OCR, the API that times out before your job finishes.",
    "Most of what's here started as a question I couldn't answer by reading. Can a genetic algorithm learn to play a platformer? Can you get a usable price comparison out of four websites that don't want to give you one? Each one turned into something that runs.",
  ],
} as const;

export type SkillGroup = {
  label: string;
  items: string[];
};

export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: [
      "TypeScript",
      "JavaScript",
      "Python",
      "Java",
      "C",
      "C#",
      "SQL",
      "Bash",
      "HTML",
      "CSS",
    ],
  },
  {
    label: "Frontend",
    items: ["React", "Next.js", "React Native / Expo", "Tailwind CSS", "HTML5 Canvas"],
  },
  {
    label: "Backend & data",
    items: [
      "FastAPI",
      "Node.js",
      "REST APIs",
      "Job queues",
      "PostgreSQL",
      "Supabase",
      "Firebase",
    ],
  },
  {
    label: "ML & computer vision",
    items: ["YOLOv8", "OpenCV", "Keras / JAX", "EasyOCR", "MediaPipe", "Genetic algorithms"],
  },
  {
    label: "Testing & QA",
    items: ["Manual testing", "Quality assurance", "Issue documentation", "Playwright"],
  },
  {
    label: "Fundamentals",
    items: [
      "Algorithms",
      "Data structures",
      "Object-oriented programming",
      "Operating systems",
      "Recursion",
    ],
  },
  {
    label: "Tooling",
    items: [
      "Git & GitHub",
      "Linux CLI",
      "VS Code",
      "IntelliJ",
      "Xcode",
      "Gradle",
      "ESLint / Prettier",
      "n8n",
      "Vercel",
    ],
  },
  {
    label: "AI workflow",
    items: ["Claude Code", "Cursor", "Google AI Studio", "NotebookLM", "AI prompting"],
  },
  {
    label: "Spoken languages",
    items: ["English (fluent)", "Hebrew (fluent)"],
  },
];
