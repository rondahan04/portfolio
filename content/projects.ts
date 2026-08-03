export type Link = {
  label: string;
  href: string;
};

export type Section = {
  heading: string;
  body: string[];
  bullets?: { title: string; text: string }[];
};

export type Media = {
  kind?: "image" | "video";
  src: string;
  /** Video only: still frame shown before playback and under reduced-motion. */
  poster?: string;
  alt: string;
  caption?: string;
  /** Logos and diagrams must not be cropped. Defaults to "cover". */
  fit?: "contain" | "cover";
  /**
   * Set when the image relies on its alpha channel. The Next image optimizer
   * will happily re-encode to JPEG depending on the client's Accept header,
   * and JPEG has no alpha, so a transparent logo comes back with a white box
   * baked in. These files are already hand-optimized webp, so skipping the
   * optimizer costs nothing and keeps the transparency.
   */
  transparent?: boolean;
};

export type Project = {
  slug: string;
  title: string;
  /** Shown under the title everywhere. One line, concrete. */
  tagline: string;
  /** 1-2 sentences for the card. What it does, from the user's side. */
  summary: string;
  year: string;
  status?: "Work in progress";
  /** Short labels on the card. Keep to 4. */
  tags: string[];
  stack: { label: string; items: string[] }[];
  /** Headline numbers for the card + detail page. Max 3. */
  metrics?: { value: string; label: string }[];
  /**
   * How the repo is laid out. Ordered so a reader follows the system:
   * entry point, then core logic, then supporting pieces, then frontend.
   * `note` stays under ~9 words so the list scans.
   */
  structure?: { path: string; note: string; group?: string }[];
  cover?: Media;
  media?: Media[];
  links?: Link[];
  sections: Section[];
  /** Said plainly, in my own voice. Recruiters trust a portfolio that admits limits. */
  honestly: string;
};

export const projects: Project[] = [
  // ──────────────────────────────────────────────────────────────
  {
    slug: "scrapegoat",
    title: "ScrapeGoat",
    tagline: "Live price comparison across four retailers that actively block scrapers",
    summary:
      "Type a product name and get the price, rating, and review count from Amazon, Best Buy, Walmart, and Newegg side by side - pulled live, not from a stale database.",
    year: "2026",
    tags: ["Python", "FastAPI", "Playwright", "Next.js"],
    metrics: [
      { value: "4", label: "fallback extraction stages" },
      { value: "4", label: "retailers supported" },
      { value: "90s", label: "slowest scrape, run as a background job" },
    ],
    structure: [
      { path: "main.py", note: "CLI entry: takes a query, prints the comparison" },
      { path: "orchestrator.py", note: "Runs all four retailers in parallel" },
      { path: "site_runner.py", note: "Per site: search, pick best match, extract" },
      { path: "sites/", note: "One HTML adapter per retailer" },
      { path: "extraction/", note: "The four-stage fallback and trust scoring" },
      { path: "matching/", note: "Fuzzy title scoring; rejects bundles and accessories" },
      { path: "api/", note: "FastAPI job server with live progress polling" },
      { path: "web/", note: "Next.js UI: results, timeline, trust badges" },
    ],
    cover: {
      src: "/projects/scrapegoat-logo.webp",
      alt: "ScrapeGoat logo",
      fit: "contain",
      transparent: true,
    },
    stack: [
      {
        label: "Backend",
        items: ["Python", "FastAPI", "Playwright", "Scrapling", "httpx", "BeautifulSoup", "pydantic"],
      },
      { label: "Frontend", items: ["Next.js", "TypeScript", "React"] },
      { label: "Services", items: ["OpenAI API", "Firecrawl"] },
      { label: "Matching", items: ["rapidfuzz", "LLM verification pass"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "Price comparison sounds like a scraping exercise until you actually try it. Every retailer defends itself differently, and they change those defences without telling you. A scraper built around one strategy - say, fetch the HTML and parse it - works on maybe one site out of four, and silently returns garbage on the rest.",
          "The harder problem is that failure is not binary. A page can load, return 200, and contain no price, because the price is injected by JavaScript half a second later. Or it loads a bot-check page that looks like a product page to a parser. I needed a system that knew when it had failed.",
        ],
      },
      {
        heading: "How it works",
        body: [
          "The core is a cascading extraction pipeline. Four strategies, ordered cheapest to most expensive, each one only firing if the previous stage came back empty:",
        ],
        bullets: [
          {
            title: "1. httpx + BeautifulSoup",
            text: "Plain HTTP fetch and static HTML parse. Milliseconds, no cost. Works when the site server-renders its prices.",
          },
          {
            title: "2. Playwright",
            text: "A real browser for pages that build their DOM in JavaScript. Slower, but sees what a user sees.",
          },
          {
            title: "3. LLM text extraction",
            text: "When the markup is hostile or obfuscated, hand the visible text to a model and ask it for structured fields.",
          },
          {
            title: "4. Firecrawl",
            text: "A managed scraping API as the last resort, for the pages that beat everything above.",
          },
        ],
      },
      {
        heading: "Knowing when you're wrong",
        body: [
          "Every result carries the method that produced it and a trust score. That turned out to be the most useful design decision in the project - when a price looks wrong, the first question is always \"which stage produced this?\", and the answer is right there in the payload instead of buried in logs.",
          "Product matching has the same problem in a different shape. Searching \"AirPods Pro\" on four sites returns four different products, some of them cases and cables. I run rapidfuzz title similarity to shortlist, then a second LLM pass that compares the candidate title and price against the query and rejects mismatches. Fuzzy matching alone was confidently wrong too often to ship.",
        ],
      },
      {
        heading: "Getting past the bot checks",
        body: [
          "Rotating browser profiles, simulated mouse movement and scroll with human-like timing, and page-settle heuristics that wait for the DOM to stop changing rather than for a fixed timeout. Scrapling handles fetcher-level fingerprinting.",
          "None of this is bulletproof and it isn't meant to be. It's enough to keep a demo working against sites that will happily serve a CAPTCHA to anything that looks automated.",
        ],
      },
      {
        heading: "The async problem",
        body: [
          "A four-site scrape takes 30 to 90 seconds. That is longer than a browser will hold an HTTP request, longer than most proxy timeouts, and far longer than a user will stare at a blank page.",
          "So the API doesn't block. Submitting a search creates a job and returns an ID immediately; the frontend polls for status and streams a live timeline of what each site is doing right now. The Next.js UI shows that timeline as it happens, plus a small game to play while you wait - which sounds like a joke, but a 60-second wait with visible progress and something to do reads as \"working\" instead of \"broken\".",
        ],
      },
    ],
    honestly:
      "No automated test suite - the parts most worth testing are the ones that talk to live websites, and I hadn't figured out a mocking strategy I trusted. Running it end to end needs OpenAI and Firecrawl API keys.",
  },

  // ──────────────────────────────────────────────────────────────
  {
    slug: "table-tennis-analyzer",
    title: "Table Tennis Analyzer",
    tagline: "Turns broadcast match footage into player tracking, score charts, and heatmaps",
    summary:
      "Give it a table tennis video and it returns an annotated replay with pose skeletons and speed-coloured ball trails, a score chart read straight off the scoreboard, a position heatmap, and a browser recap.",
    year: "2026",
    tags: ["Computer Vision", "YOLOv8", "OCR", "React"],
    metrics: [
      { value: "2", label: "models (1 custom-trained)" },
      { value: "3", label: "outputs per match: video, chart, heatmap" },
      { value: "0", label: "manual tagging required" },
    ],
    structure: [
      {
        path: "table_tennis_analyzer.py",
        note: "Main pipeline: pose, ball trail, scoreboard OCR",
      },
      { path: "generate_ball_csv.py", note: "Per-frame ball track, despiked and gap-filled" },
      { path: "ball_track_helpers.py", note: "Shared ball inference, device pick, smoothing" },
      { path: "generate_heatmap.py", note: "Renders player density over a gameplay frame" },
      { path: "train_ball_model.py", note: "Trains the custom YOLO ball detector" },
      { path: "extract_frames.py", note: "Pulls evenly spaced frames for labelling" },
      { path: "web/", note: "React recap site, charts the score CSV" },
    ],
    // Media pending - annotated stills and the walkthrough clip go here.
    stack: [
      { label: "Vision", items: ["Ultralytics YOLOv8", "OpenCV", "EasyOCR"] },
      { label: "Data", items: ["NumPy", "SciPy", "Matplotlib", "Roboflow"] },
      { label: "Frontend", items: ["Vite", "React", "TypeScript", "Chart.js"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "Match analytics for table tennis exist, but they come from either expensive camera rigs or someone tagging events by hand. I wanted to know how far you could get from ordinary broadcast video with no instrumentation at all - just the pixels.",
        ],
      },
      {
        heading: "Tracking two players and a very small ball",
        body: [
          "Player tracking uses YOLOv8-pose, which gives full skeletons rather than boxes. Assigning detections to players is simpler than it sounds in this sport: the table splits the frame, so the leftmost and rightmost centroids are the two players, and that holds through rallies without needing a tracker with identity memory.",
          "The ball was the real work. A table tennis ball is a handful of pixels moving fast enough to motion-blur, and no off-the-shelf model detects it reliably. So I built a dataset: extract frames from source video, label the ball in Roboflow, and train a dedicated YOLO detector on it. That custom model is the difference between a demo that mostly works and one that doesn't.",
        ],
      },
      {
        heading: "Reading the scoreboard",
        body: [
          "The score is already on screen, so the score chart is an OCR problem rather than a rally-detection problem. EasyOCR runs on a cropped scoreboard region, sampled every N frames rather than every frame - the score changes a few dozen times in a match, so per-frame OCR is almost entirely wasted compute.",
          "Two filters make the output usable. A validity check drops frames that aren't live gameplay - replays, crowd shots, graphics - before they can inject nonsense readings. And a frozen-frame detector stops the pass early when the video stops changing, instead of grinding through a static end card.",
          "Readings collapse into a single monotonic series, (games won × 10) + points, which makes the score chart trivial to plot and makes bad OCR reads obvious as spikes.",
        ],
      },
      {
        heading: "The outputs",
        body: [
          "Ball trails are coloured by inferred speed on a blue-to-yellow-to-red ramp, so a fast smash is visually distinct from a slow push without reading a number.",
          "The fastest-shot clip uses two passes. The first scans the whole segment recording ball speeds; the second goes back and cuts a 15-second window around the peak. You can't do it in one pass because you don't know what the maximum is until you've seen the end.",
          "Everything lands in a small React recap page - score chart, heatmap, annotated clips - so the output is something you look at rather than a folder of PNGs.",
        ],
      },
    ],
    honestly:
      "The trained ball weights and the labelled dataset aren't in the repo, so it won't run straight from a clone. No automated tests - the pipeline is validated by watching the annotated output, which catches real errors but isn't a substitute for a test suite.",
  },

  // ──────────────────────────────────────────────────────────────
  {
    slug: "icy-tower",
    title: "Icy Tower - Game & Neuroevolution AI",
    tagline: "A physics platformer written from scratch, then a 403-parameter network evolved to play it",
    summary:
      "First a browser platformer built with no game engine - custom physics, webcam hand control, ghost replays. Then a neural network taught to play it by a genetic algorithm, reaching floor 179 after 2,000 generations.",
    year: "2025 - 2026",
    tags: ["Vanilla JS", "Canvas", "MediaPipe", "Genetic Algorithms"],
    metrics: [
      { value: "179", label: "floors reached by the AI" },
      { value: "2,000", label: "generations trained" },
      { value: "0", label: "game engines or ML libraries used" },
    ],
    structure: [
      {
        group: "Game",
        path: "index.html",
        note: "Canvas page; loads the game and hand tracking",
      },
      { group: "Game", path: "game.js", note: "Physics, sprites, combos, coins, ghost replays" },
      {
        group: "AI",
        path: "icy_tower.py",
        note: "Python port of the game, headless for training",
      },
      { group: "AI", path: "neural_net.py", note: "The 14-16-8-3 network and weight serialising" },
      {
        group: "AI",
        path: "genetic_algorithm.py",
        note: "Elites, layer-wise crossover, adaptive mutation",
      },
      { group: "AI", path: "train_headless.py", note: "The 2,000-generation curriculum run" },
      {
        group: "AI",
        path: "best_weights.json",
        note: "The bridge: Python writes it, the browser reads it",
      },
    ],
    cover: {
      kind: "video",
      src: "/video/icytower-training.mp4",
      poster: "/video/icytower-training-poster.webp",
      alt: "Training run: fitness and best-floor curves climbing on the left, the AI playing the game on the right",
    },
    media: [
      {
        kind: "video",
        src: "/video/icytower-training.mp4",
        poster: "/video/icytower-training-poster.webp",
        alt: "Split screen showing generation-by-generation training curves alongside the agent playing",
        caption:
          "One run, both halves of the project: fitness and best-floor per generation on the left, the evolved agent playing the browser game on the right. Floor 8 at generation 500, floor 130 by 2,000.",
      },
      {
        src: "/projects/icytower-characters.webp",
        alt: "Character selection screen with locked and unlockable characters",
        caption:
          "Character select. Coins earned in-run unlock characters and cosmetic packs, persisted to localStorage.",
      },
    ],
    stack: [
      { label: "Game", items: ["Vanilla JavaScript (ES6+)", "HTML5 Canvas", "Web Audio API"] },
      { label: "Input", items: ["MediaPipe Hands", "Keyboard", "Touch"] },
      { label: "AI", items: ["Python", "Keras 3 on JAX", "NumPy", "pygame"] },
      { label: "Training UI", items: ["FastAPI", "Server-Sent Events", "Gradio"] },
    ],
    sections: [
      {
        heading: "Part one: the game",
        body: [
          "Icy Tower's whole design rests on one mechanic - the faster you're running when you jump, the higher you go. Everything else is a consequence of that. So I wrote the physics by hand rather than reaching for Phaser or Matter.js, because the interesting part was exactly the part an engine would have abstracted away.",
          "The loop is fixed-timestep with an accumulator and a 250ms delta cap. Fixed-timestep because coupling physics to frame rate means the game plays differently on different machines; the delta cap because a browser tab that loses focus for ten seconds would otherwise try to simulate ten seconds in one frame and spiral.",
          "Collision is hand-rolled AABB. Platforms that scroll off the bottom get recycled to the top rather than allocated fresh, so an infinite tower runs in constant memory.",
        ],
      },
      {
        heading: "Playing with your hands",
        body: [
          "There's a camera mode that reads your hand through the webcam with MediaPipe Hands and uses it as the controller. It was a weekend curiosity that turned into the most interesting input problem in the project, because raw landmark data is far too noisy to drive a platformer directly.",
        ],
        bullets: [
          {
            title: "Smoothing and a deadzone",
            text: "Hand position runs through an exponential moving average, with a neutral zone around centre so a resting hand doesn't make the character drift.",
          },
          {
            title: "Two ways to jump",
            text: "A fast upward flick, or a thumb-to-index pinch. Two gestures because one of them always feels wrong depending on how you hold your hand.",
          },
          {
            title: "Rejecting false positives",
            text: "The flick-jump is guarded against horizontal velocity, so moving sideways fast doesn't register as a jump. Each gesture sits behind its own latch, so a single motion can't fire twice.",
          },
        ],
      },
      {
        heading: "Ghost replays",
        body: [
          "Every run records frame by frame to JSON. Load one back and a translucent ghost of that run plays alongside you, fading out when its data ends. Racing your own best run is a better feedback loop than a number on a leaderboard.",
        ],
      },
      {
        heading: "Part two: teaching a network to play it",
        body: [
          "The AI is neuroevolution, not reinforcement learning - a 14→16→8→3 network with 403 parameters, evolved by a genetic algorithm I wrote by hand. No gradients, no RL library. Population of 200, top 10% carried forward untouched.",
          "Three decisions did most of the work:",
        ],
        bullets: [
          {
            title: "Layer-wise crossover",
            text: "Children inherit whole kernel-and-bias pairs from each parent rather than a random mix of individual weights. Splicing weights mid-layer destroys whatever the layer had learned; swapping layers as units preserves it.",
          },
          {
            title: "Fitness shaped to give early gradient",
            text: "height × 0.5 + floor × 1000. Generation zero contains nobody who can land on a platform, so a floor-only fitness gives every agent a score of zero and evolution has nothing to select on. The height term breaks that tie and gets the process moving.",
          },
          {
            title: "One seed per generation",
            text: "Every agent in a generation plays the identical tower. Otherwise the fittest agent is just the one that got easy platforms, and you select for luck instead of skill.",
          },
        ],
      },
      {
        heading: "Curriculum and infrastructure",
        body: [
          "Training runs a three-phase difficulty curriculum - one easy platform template, then three fixed ones, then all ten shuffled. Dropping agents into full difficulty immediately meant almost nobody scored, and evolution stalled.",
          "Mutation strength is adaptive: the standard deviation doubles after five generations without improvement, then settles once progress resumes. It's a cheap way out of local optima.",
          "Training can't run in a browser, so there's a headless Python physics simulation that mirrors the JavaScript game's behaviour. Evolved weights serialise to JSON and load into both runtimes, which means the network you trained in Python is the network you watch play in the browser. A FastAPI server streams live training stats over SSE to a dashboard.",
        ],
      },
    ],
    honestly:
      "The whole game lives in a single game.js file - splitting it into modules is the top item on its own roadmap and I haven't done it. The sprites and sounds come from the original Icy Tower, so this stays a personal learning project rather than anything I'd publish as my own artwork.",
  },

  // ──────────────────────────────────────────────────────────────
  {
    slug: "plantai",
    title: "PlantAI",
    tagline: "Photograph a sick houseplant, get a species ID, a diagnosis, and what to do about it",
    summary:
      "A React Native app that chains two vision models - one to identify the plant, one to diagnose what's wrong with it - and returns a treatment plan. Backed by a nursery-discovery pipeline that finds where to buy the fix.",
    year: "2026",
    status: "Work in progress",
    tags: ["React Native", "Expo", "TypeScript", "LLM pipelines"],
    metrics: [
      { value: "2", label: "chained vision models" },
      { value: "5", label: "external APIs orchestrated" },
      { value: "4", label: "surfaces sharing one core" },
    ],
    structure: [
      { path: "App.tsx", note: "Expo entry: navigation stack, fonts, theme" },
      { path: "src/", note: "Screens, camera diagnosis, nursery service clients" },
      { path: "scraper/", note: "Places discovery, then scrape and extract stock" },
      { path: "server/", note: "Node API serving the nearby nursery search" },
      { path: "dashboard/", note: "Local dashboard for testing scraper queries" },
      { path: "scripts/", note: "Offline job rebuilding the nursery dataset" },
      { path: "design-system/", note: "Tokens and layout rules for every screen" },
    ],
    cover: {
      src: "/projects/plantai-sick-plant.webp",
      alt: "A monstera with damaged, yellowing leaves - the kind of photo the app diagnoses",
    },
    stack: [
      { label: "Mobile", items: ["React Native 0.85", "Expo SDK 56", "React Navigation", "Reanimated", "react-native-maps"] },
      { label: "Backend", items: ["Node.js", "TypeScript"] },
      { label: "AI & data", items: ["PlantNet", "Anthropic Claude", "OpenAI", "Firecrawl", "Tavily", "Google Places"] },
    ],
    sections: [
      {
        heading: "The idea",
        body: [
          "Plant identification apps tell you what you own. They don't tell you why it's dying, and they definitely don't tell you where to buy the specific thing that fixes it. PlantAI tries to close that loop: photo in, species and diagnosis out, then a route to the nearest nursery that stocks the treatment.",
        ],
      },
      {
        heading: "Two models, chained",
        body: [
          "Species identification goes to PlantNet, which is purpose-built for it and beats a general model. That result then becomes context for a second call to Claude or GPT, which does the diagnosis and writes the treatment steps. Splitting it this way means the diagnosis model knows what it's looking at instead of guessing species and disease at once.",
          "The failure path mattered more than I expected. PlantNet returns a 404 when the photo isn't a plant, so that case is caught explicitly and surfaced as \"this isn't a plant\" rather than falling through as a generic error. Users photograph the wrong thing constantly.",
          "Uploading the image hit an Expo quirk worth recording: React Native's WinterCG FormData doesn't accept the blob shapes most upload examples assume. The fix was streaming expo-file-system File blobs directly.",
        ],
      },
      {
        heading: "Finding nurseries that actually stock it",
        body: [
          "This is the part I'm proudest of and the part that isn't finished. Nurseries are small businesses with wildly inconsistent websites, so there's no API to ask. The pipeline works like this:",
        ],
        bullets: [
          {
            title: "Discover",
            text: "Google Places Text Search finds candidate nurseries near the user.",
          },
          {
            title: "Fingerprint the platform",
            text: "Detect whether each site is Shopify, WooCommerce, Wix, or unknown - each needs different handling. Results cache to disk so the same site is only fingerprinted once.",
          },
          {
            title: "Scrape with a fallback",
            text: "Firecrawl first, Tavily if it fails, then narrow the page down to a price-focused excerpt before spending tokens on it.",
          },
          {
            title: "Extract, then verify",
            text: "A model pulls structured JSON, and a second critic pass checks it before it's trusted. Single-pass extraction hallucinated prices often enough to need the check.",
          },
        ],
      },
      {
        heading: "Structure",
        body: [
          "One shared core sits behind a dependency-injection seam and gets consumed four ways: by the mobile app, by an offline dataset builder, by an interactive dashboard, and by a small HTTP server. That seam is also what makes the core testable without network access, which is why this is the one project here with a real unit test suite, running under Node's built-in test runner.",
        ],
      },
    ],
    honestly:
      "The app currently ships a static nurseries.json, so the distances and photos you see in it are placeholder data - the live pipeline works standalone but takes 30 to 60 seconds, which is too slow to sit in front of a user without a rethink. Wiring it in properly is the next piece of work.",
  },

  // ──────────────────────────────────────────────────────────────
  {
    slug: "automations",
    title: "Workflow Automations",
    tagline: "Two bots that have been quietly running on n8n Cloud",
    summary:
      "A bilingual Telegram grocery-list bot backed by Postgres, and a flight price monitor that watches a Google Sheet wishlist and alerts when fares move.",
    year: "2025",
    tags: ["n8n", "Telegram", "Supabase", "Amadeus API"],
    structure: [
      {
        group: "Grocery Bot",
        path: "workflow.json",
        note: "The exported graph: Telegram trigger to Postgres",
      },
      { group: "Grocery Bot", path: "schema.sql", note: "Groceries table: item, status, timestamps" },
      {
        group: "Flight Monitor",
        path: "TakeResult.js",
        note: "Expands one sheet row into seven date searches",
      },
      {
        group: "Flight Monitor",
        path: "Parser.js",
        note: "Unwraps the Amadeus response, adds airline names",
      },
    ],
    cover: {
      src: "/projects/n8n-flight-workflow.webp",
      alt: "The n8n workflow graph for the flight price monitor",
      fit: "contain",
    },
    media: [
      {
        src: "/projects/n8n-grocery-workflow.webp",
        alt: "Grocery bot workflow graph in n8n",
        caption: "Grocery Bot - Telegram trigger through command parsing to Postgres.",
        fit: "contain",
      },
      {
        src: "/projects/n8n-flight-workflow.webp",
        alt: "Flight price monitor workflow graph in n8n",
        caption: "Flight monitor - sheet read, date fan-out, Amadeus search, diff against last run.",
        fit: "contain",
      },
    ],
    stack: [
      { label: "Platform", items: ["n8n Cloud", "JavaScript code nodes"] },
      { label: "Grocery Bot", items: ["Telegram Bot API", "Supabase", "PostgreSQL"] },
      { label: "Flight Monitor", items: ["Amadeus API", "Google Sheets"] },
    ],
    sections: [
      {
        heading: "Grocery Bot",
        body: [
          "A Telegram bot for a shared shopping list, handling commands in both English and Hebrew - add/remove and הוסף/הסר - with normalisation so casing and stray whitespace don't create duplicate entries.",
          "State lives in Supabase Postgres: identity primary key, UTC timestamps, and a status column so removed items are marked rather than deleted, which keeps history intact. The workflow is exported to JSON in the repo, so it can be imported and run rather than just looked at.",
        ],
      },
      {
        heading: "Flight Price Monitor",
        body: [
          "Reads a wishlist of routes and dates from a Google Sheet and, on a schedule, searches the Amadeus API around each one. Each row fans out into up to seven searches covering ±3 days, since flying a day either side is often dramatically cheaper. Past dates are filtered out and the row's original date is flagged so the preferred option stays identifiable in the results.",
          "The useful part is the diffing. A parallel branch pulls the previous run's results, renames the fields to avoid collisions, merges the two sets, and routes through conditionals to either fire an alert or quietly update the row. Without that, a price monitor is just a thing that emails you the same fare every morning.",
        ],
      },
    ],
    honestly:
      "These are low-code - most of the logic lives in n8n's graph rather than in code I wrote, and the hand-written JavaScript is under a hundred lines across both. I'm including them because they're the two things here that have run unattended for months, not as a demonstration of engineering depth.",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
