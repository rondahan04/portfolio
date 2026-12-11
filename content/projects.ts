export type Link = {
  label: string;
  href: string;
  /**
   * Which mark to render beside it. Defaults to the GitHub one, because every
   * link here was a repo until PlantAI gained a published docs site.
   */
  kind?: "repo" | "site";
};

const GH = "https://github.com/rondahan04";

/** One beat of an ordered explanation. Title carries the point, text the detail. */
export type Step = {
  title: string;
  text: string;
  /** Splits a flow that spans two systems, e.g. two separate bots. */
  group?: string;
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
  /**
   * Tall phone-shaped media. The media block is built for landscape stills, so
   * it stretches everything to the column width - which turns a 350x760 screen
   * recording into a 1,524px-tall wall. Set this and the item is centred and
   * capped by height instead.
   */
  portrait?: boolean;
};

/**
 * One screen of a phone app, captured in both of the app's own themes.
 *
 * Two files rather than one because the app follows the device appearance,
 * and the page shows whichever matches the site's theme toggle - a light
 * screenshot on a dark page reads as a hole punched in it.
 */
export type Screen = {
  /** Screenshot with the app in its light theme. */
  light: string;
  /** The same screen, app in dark. */
  dark: string;
  /** One to three words, shown under the phone. */
  label: string;
  /** One line: what this screen is. */
  note: string;
  /** Shared by both files - they are the same screen. */
  alt: string;
};

/**
 * Per-project accent. Both values are verified above 4.5:1 against their own
 * theme background, so the tagline stays readable rather than becoming
 * decorative colour. Applied to the tagline and the card's index rule only:
 * the rest of the page keeps the site accent, so five projects read as five
 * identities inside one system rather than five different designs.
 */
export type Accent = { dark: string; light: string };

/**
 * A pipeline as rows flowing top to bottom.
 *
 * A row holds one node, or several when work happens in parallel. The
 * connector above a row can be labelled, which is what carries the shape the
 * numbered prose cannot: "if empty" marks a fallback cascade, "in parallel"
 * marks a fan-out. `dim` marks a node that only runs when the one beside it
 * failed.
 */
export type Diagram = {
  caption: string;
  rows: {
    /** Label on the connector entering this row. */
    edge?: string;
    nodes: { label: string; note?: string; dim?: boolean }[];
  }[];
};

/**
 * Optional decorative cover art for the home-page coverflow rack only.
 * Stylized, not a screenshot of the running app - used because `cover`
 * carries real evidence (a screenshot, logo or footage) and must stay
 * that way on the project page. Never rendered anywhere but the rack.
 */
export type CoverArt = Media;

export type Project = {
  slug: string;
  title: string;
  accent: Accent;
  /** Shown under the title everywhere. One line, concrete. */
  tagline: string;
  /** 1-2 sentences for the card and for page metadata. */
  summary: string;
  year: string;
  status?: "Work in progress";
  /** Short labels on the card. Keep to 4. */
  tags: string[];
  /** 2-3 sentences opening the detail page. Plain description, no story. */
  what: string;
  /** Ordered walk through the system, start to finish. */
  architecture: Step[];
  /** The same system as a shape. Shows branching the prose list cannot. */
  diagram?: Diagram;
  /** The decisions worth defending: why this tool, why this approach. */
  techNotes: Step[];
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
  /** See `CoverArt` - decorative, home-page rack only. */
  coverArt?: CoverArt;
  /**
   * Up to three screens, framed as handsets directly under the page header.
   * For an app, this answers "what is it" before the first paragraph does.
   */
  showcase?: Screen[];
  /** The rest of the screens, in a scrolling strip further down the page. */
  tour?: Screen[];
  media?: Media[];
  links?: Link[];
  /**
   * Internal route to a playable build. Separate from `links`, which are
   * external repo links rendered with a GitHub mark and a new-tab target.
   */
  playHref?: string;
  /**
   * Externally hosted demo. Separate from `playHref` (which is embedded in the
   * page) and from `links` (which render with a GitHub mark). `note` is shown
   * beside it, because a demo that is not the live system has to say so at the
   * point of the click rather than only after it.
   */
  demo?: { href: string; label: string; note?: string };
  /** Said plainly. A portfolio that admits limits reads as more credible. */
  honestly: string;
};

export const projects: Project[] = [
  // ──────────────────────────────────────────────────────────────
  {
    slug: "icy-tower",
    title: "Icy Tower - Game & AI",
    accent: { dark: "#b39aff", light: "#6132c9" },
    tagline: "A game written from scratch, then a network evolved to play it",
    summary:
      "A browser platformer built with no game engine, plus a neural network taught to climb it by a genetic algorithm, reaching floor 179 after 2,000 generations.",
    year: "2025 - 2026",
    tags: ["Vanilla JS", "Canvas", "MediaPipe", "Genetic Algorithms"],

    what: "A browser remake of Icy Tower built without a game engine, and a neural network taught to play it. The game has hand-written physics, a webcam hand-tracking control mode, ghost replays of previous runs and a coin economy with unlockable characters. The AI side is a neural network evolved by a genetic algorithm, which reached floor 179 after 2,000 generations.",

    architecture: [
      {
        group: "Game",
        title: "The clock runs at a fixed rate",
        text: "The game always takes the same size step, whatever the frame rate, so a fast machine and a slow one play the same. If the tab goes to the background the step is capped, otherwise coming back would replay ten seconds at once.",
      },
      {
        group: "Game",
        title: "Movement written by hand",
        text: "Gravity, friction, and how the player lands on a platform are all written directly. The rule that matters: the faster you are running, the higher you jump. Everything else in the game is built on that one line.",
      },
      {
        group: "Game",
        title: "Platforms get reused",
        text: "A platform that scrolls off the bottom is moved back to the top instead of being thrown away, so the tower can go on forever without the memory growing.",
      },
      {
        group: "Game",
        title: "Three ways to play",
        text: "Keyboard, touch, or webcam. In webcam mode your hand steers, and a quick flick up or a pinch makes you jump. The hand position is smoothed first, or every tremor would read as a move.",
      },
      {
        group: "AI",
        title: "The game again, with nothing to look at",
        text: "Training needs to play thousands of games a minute, which no browser will do. So the game was rebuilt in Python and run headless: no window, no drawing, just the numbers.",
      },
      {
        group: "AI",
        title: "Evolve, do not train",
        text: "Population of 200, top 10% carried forward untouched, layer-wise crossover that swaps whole kernel and bias pairs, and a mutation sigma that doubles after five generations without improvement.",
      },
      {
        group: "AI",
        title: "One bridge file",
        text: "Evolved weights serialise to JSON that both runtimes read, so the network trained in Python is the same one that plays in the browser.",
      },
    ],

    diagram: {
      caption:
        "The two repos are one system. The Python port exists so training can run without a browser, and best_weights.json is the only thing that crosses between them.",
      rows: [
        { nodes: [{ label: "game.js", note: "the brain of the game" }] },
        {
          edge: "ported to",
          nodes: [{ label: "icy_tower.py", note: "same brain, but headless" }],
        },
        {
          edge: "2,000 generations",
          nodes: [
            { label: "genetic_algorithm.py", note: "200 pop, 10% elites" },
            { label: "neural_net.py", note: "the player's decision-maker" },
          ],
        },
        { edge: "writes", nodes: [{ label: "best_weights.json", note: "the bridge" }] },
        {
          edge: "read back by",
          nodes: [{ label: "Browser AI mode", note: "same weights, live" }],
        },
      ],
    },

    techNotes: [
      {
        title: "No engine, deliberately",
        text: "Phaser or Matter.js would have abstracted away exactly the part that was interesting: the momentum-to-jump-height coupling and the collision handling.",
      },
      {
        title: "Neuroevolution rather than reinforcement learning",
        text: "No gradients and no RL library. The genetic algorithm is written by hand, which made every design choice something I had to configure.",
      },
      {
        title: "Taught one skill at a time",
        text: "Training all of it at once went nowhere, so it was split into stages. Roughly the first 500 generations only rewarded jumping. The next 500 added moving left and right, which is what makes a jump go anywhere. Only then did the score start counting floors climbed. Each stage starts from the winners of the last one, so nothing is relearned from scratch.",
      },
      {
        title: "Fitness shaped to give early signal",
        text: "Height times 0.5 plus floor times 1000. Generation zero contains nobody who can land on a platform, so a floor-only score gives every agent zero and evolution has nothing to select on.",
      },
      {
        title: "One seed per generation",
        text: "Every agent in a generation plays an identical tower. Otherwise the fittest agent is just the one that got easy platforms, and the run selects for luck.",
      },
      {
        title: "Layer-wise crossover",
        text: "Children inherit whole layers from each parent instead of a random mix of individual weights. Splicing mid-layer destroys whatever that layer had learned.",
      },
    ],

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

    // Two repos: the game came first, the AI is built on top of a copy of it.
    links: [
      { label: "Game repo", href: `${GH}/icy_tower` },
      { label: "AI repo", href: `${GH}/icy_neural_network` },
    ],

    playHref: "/games/icy-tower/index.html",

    cover: {
      kind: "video",
      src: "/video/icytower-training.mp4",
      poster: "/video/icytower-training-poster.webp",
      alt: "Training run: fitness and best-floor curves climbing on the left, the AI playing the game on the right",
    },

    coverArt: {
      src: "/projects/icytower-cover-art.webp",
      alt: "Stylized cover art: a pixel-art ICYTOWER title over an in-game scoreboard and the climbing character",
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
    ],

    stack: [
      { label: "Game", items: ["Vanilla JavaScript (ES6+)", "HTML5 Canvas", "Web Audio API"] },
      { label: "Input", items: ["MediaPipe Hands", "Keyboard", "Touch"] },
      { label: "AI", items: ["Python", "Keras 3 on JAX", "NumPy", "pygame"] },
      { label: "Training UI", items: ["FastAPI", "Server-Sent Events", "Gradio"] },
    ],

    honestly:
      "The whole game lives in a single 4,400-line game.js file. Splitting it into modules is the top item on its own roadmap and I have not done it.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "scrapegoat",
    title: "ScrapeGoat",
    accent: { dark: "#f0b45e", light: "#8a5300" },
    tagline: "Live price comparison across four retailers that actively block scrapers",
    summary:
      "Type a product name and get the price, rating, and review count from Amazon, Best Buy, Walmart, and Newegg side by side, pulled live rather than from a stale database.",
    year: "2026",
    tags: ["Python", "FastAPI", "Playwright", "Next.js"],

    what: "Type a product name and ScrapeGoat searches Amazon, Best Buy, Walmart and Newegg at the same time, then shows the price, rating and review count from each one side by side. Everything is fetched live at the moment you ask, not read out of a cached database. Every result also carries the method that produced it and a trust score, so a solid number is distinguishable from a shaky one.",

    architecture: [
      {
        title: "Submit a job, do not block",
        text: "A full run takes 30 to 90 seconds, longer than a browser will hold a request open. The FastAPI layer creates a job, returns an ID straight away, and the frontend polls it.",
      },
      {
        title: "Fan out across retailers",
        text: "The orchestrator runs all four sites in parallel threads rather than in sequence, so total time is the slowest site instead of the sum of all four.",
      },
      {
        title: "Extract with a four-stage fallback",
        text: "Per site, strategies fire cheapest first and each only runs if the previous returned nothing: httpx + BeautifulSoup, then Playwright, then LLM text extraction, then Firecrawl.",
      },
      {
        title: "Match the right product",
        text: "rapidfuzz shortlists candidates by title similarity, then a second LLM pass checks the candidate really is the same product and rejects cases, cables and bundles.",
      },
      {
        title: "Score every result",
        text: "Each price records which stage produced it plus a trust score, so a wrong number can be traced to a stage from the payload instead of from logs.",
      },
      {
        title: "Stream progress back",
        text: "The Next.js UI polls the job and renders a live timeline of what each site is doing, so a 60 second wait reads as working rather than broken.",
      },
    ],

    diagram: {
      caption:
        "Each extraction stage only runs if the one above it came back empty, so a cheap fetch handles most pages and the expensive stages stay rare. Every result records which stage produced it.",
      rows: [
        { nodes: [{ label: "Search query", note: "CLI or web UI" }] },
        {
          edge: "in parallel",
          nodes: [
            { label: "Amazon" },
            { label: "Best Buy" },
            { label: "Walmart" },
            { label: "Newegg" },
          ],
        },
        {
          edge: "per site, cheapest first",
          nodes: [{ label: "httpx + BeautifulSoup", note: "static HTML" }],
        },
        { edge: "if empty", nodes: [{ label: "Playwright", note: "real browser", dim: true }] },
        {
          edge: "if empty",
          nodes: [{ label: "LLM extraction", note: "from visible text", dim: true }],
        },
        { edge: "if empty", nodes: [{ label: "Firecrawl", note: "managed API", dim: true }] },
        {
          edge: "then",
          nodes: [
            { label: "rapidfuzz", note: "shortlist by title" },
            { label: "LLM verify", note: "reject wrong product" },
          ],
        },
        { nodes: [{ label: "Price + method + trust score" }] },
      ],
    },

    techNotes: [
      {
        title: "Playwright, because HTTP is not enough",
        text: "Plenty of retail pages return 200 with no price in the HTML, because the price is injected by JavaScript a moment later. A real browser sees what a user sees.",
      },
      {
        title: "The LLM is a fallback, not the default",
        text: "Model calls are the slowest and most expensive stage, so they only fire when parsing has already failed. Most requests never reach them.",
      },
      {
        title: "Anti-bot handling",
        text: "Rotating browser profiles, simulated mouse movement and scroll with human timing, and page-settle heuristics that wait for the DOM to stop changing instead of for a fixed timeout. Scrapling covers fetcher-level fingerprinting.",
      },
      {
        title: "Fuzzy matching alone was not safe",
        text: "Title similarity confidently returned the wrong product often enough that it could not ship on its own, which is why the verification pass exists.",
      },
    ],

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

    links: [{ label: "Repo", href: `${GH}/shopping_websites_scraper` }],

    /* Frontend only. The real backend needs a headless browser, 30-90s jobs
       and live API keys, so it cannot sit on a public endpoint - the demo
       replays one recorded run instead. The note says so before the click,
       not after it. */
    demo: {
      href: "https://scrapegoat-demo.vercel.app",
      label: "Try the interface",
      note: "recorded run, not a live scrape",
    },

    cover: {
      src: "/projects/scrapegoat-logo.webp",
      alt: "ScrapeGoat logo",
      fit: "contain",
      transparent: true,
    },

    coverArt: {
      src: "/projects/scrapegoat-cover-art.webp",
      alt: "Stylized cover art: a sci-fi 'SCRAPER' UI mockup with Amazon, Best Buy and cart icons over a scraped results table",
    },

    /* Captured from a real local run against the live retailers, not mocked.
       Deliberately no results table: reproducing one needs the OpenAI and
       Firecrawl keys that stages 3 and 4 depend on, and a run with those
       stages disabled matched a 1TB drive to a 2TB query - exactly the
       failure the LLM verification pass exists to prevent. A screenshot of
       the system with its safety net off would misrepresent it. */
    media: [
      {
        src: "/projects/scrapegoat-search.webp",
        alt: "ScrapeGoat's search screen: a terminal-styled prompt reading 'what are you comparing?' above a query field and a scan button",
        caption:
          "The entry point. One query fans out to Amazon, Best Buy, Walmart and Newegg at once, so the wait is the slowest retailer rather than the sum of all four.",
        fit: "contain",
      },
      {
        src: "/projects/scrapegoat-run.webp",
        alt: "A run in progress at 62%: a status line reading 'Finished with Best Buy - no price found this time', a progress bar, a list of completed stores, and a small dodge game filling the wait",
        caption:
          "A live run. Because a full scrape takes 30 to 90 seconds, the API returns a job ID immediately and the UI polls it: the bar, the per-store line and the result cards all update as each retailer finishes. The dodge game fills the wait, which is the difference between a page that looks busy and one that looks broken.",
        fit: "contain",
      },
    ],

    stack: [
      {
        label: "Backend",
        items: ["Python", "FastAPI", "Playwright", "Scrapling", "httpx", "BeautifulSoup", "pydantic"],
      },
      { label: "Frontend", items: ["Next.js", "TypeScript", "React"] },
      { label: "Services", items: ["OpenAI API", "Firecrawl"] },
      { label: "Matching", items: ["rapidfuzz", "LLM verification pass"] },
    ],

    honestly:
      "No automated test suite. The parts most worth testing are the ones that talk to live websites, and I had not found a mocking strategy I trusted. Running it end to end needs OpenAI and Firecrawl API keys.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "plantai",
    title: "PlantAI",
    accent: { dark: "#74d68a", light: "#12703a" },
    tagline: "Photograph a houseplant, get a diagnosis, then find the fix in a real nursery",
    summary:
      "An iOS and Android app on Expo in front of a gated Node API: one photo returns the species, a health read and a care plan, and a live search prices the treatment at real Israeli nurseries.",
    year: "2026",
    tags: ["React Native", "Expo", "Node API", "Supabase"],

    what: "Photograph a houseplant and PlantAI names the species, reads how it is doing, and writes a care plan for the pot it is actually growing in. Every plant lands in a library that follows the account rather than the handset, with watering reminders, one calendar for water, food, repotting and new leaves, and a photo journal. When a plant needs something you do not own - a fertiliser, an insecticidal soap, the plant itself - the app searches real Israeli nurseries for it and compares what they charge.",

    architecture: [
      {
        title: "One photo, one gated API",
        text: "The photo is resized on the device and posted to a Node API that holds every provider key. Requests carry a shared header and are metered - a per-minute limit per IP and a daily cap for the whole service - so the app ships with no AI or scraping key of its own.",
      },
      {
        title: "Identify with a specialist first",
        text: "PlantNet returns ten candidates and their scores are summed per genus, which is the level the care advice is actually written at. A 404 or an empty result means the photo is not a plant: the API answers 422 and the app says so, rather than diagnosing a coffee mug.",
      },
      {
        title: "Ask the general model only when the specialist is unsure",
        text: "GPT is called when PlantNet fails, scores under 40, or knows the genus but not the species - and its answer is only taken above 70. Most photos never reach it.",
      },
      {
        title: "Say how sure it is",
        text: "Confidence resolves to a tier - high, moderate, low, or genus-only - and the screen shows it. A 47% match opens with 'we are not certain of the species' and a retake button, because everything below that line assumes the identification was right.",
      },
      {
        title: "Diagnose, then write the plan for the pot",
        text: "The same model reads the photo for health and produces the issues and treatments. The care plan is per genus and per growing medium, so potting mix, aroid mix, LECA and pon each get their own watering and feeding advice, cached per genus.",
      },
      {
        title: "The library is the account",
        text: "Supabase holds the account, the plants, their logs and their photos in a private bucket. Photos are mirrored to disk on the device, so a cold start paints the library instantly instead of waiting on the network.",
      },
      {
        title: "The nursery search is a job, not a request",
        text: "Reading real shops takes far longer than an HTTP request should, so the API answers with a job id and the app polls it - 1.5 seconds, backing off to 5. Identical searches merge into one job, and a cached search returns without spending the daily cap.",
      },
      {
        title: "Read the shop, not the search engine",
        text: "Each nursery site is fingerprinted as Shopify, WooCommerce, Wix, VirtueMart or unknown, then read through its own storefront API where it has one, and through Firecrawl, Tavily or its sitemap where it does not. A model plans the query, extracts the prices and verifies them; a shop that cannot be read says 'could not check this shop' instead of guessing.",
      },
    ],

    diagram: {
      caption:
        "Two chains behind one app. The diagnosis chain answers in seconds and sits in front of the user; the nursery chain reads live shops, which is why it is a job with a cache in front of it.",
      rows: [
        { nodes: [{ label: "Photo", note: "resized on the device" }] },
        {
          edge: "POST /api/diagnose",
          nodes: [{ label: "Node API", note: "gated, keys live here" }],
        },
        {
          edge: "identify",
          nodes: [
            { label: "PlantNet", note: "ten candidates, summed per genus" },
            { label: "GPT", note: "only when PlantNet is unsure", dim: true },
          ],
        },
        {
          edge: "health + plan",
          nodes: [{ label: "GPT", note: "per genus, per growing medium" }],
        },
        { edge: "save", nodes: [{ label: "Supabase", note: "account, plants, photos" }] },
        {
          edge: "separately, to act on it",
          nodes: [{ label: "Google Places", note: "nurseries nearby" }],
        },
        {
          edge: "fingerprint each shop",
          nodes: [{ label: "Shopify / Woo / Wix", note: "storefront API where there is one" }],
        },
        {
          edge: "otherwise",
          nodes: [
            { label: "Firecrawl" },
            { label: "Tavily", note: "and the sitemap, as fallbacks", dim: true },
          ],
        },
        {
          edge: "extract, then check",
          nodes: [
            { label: "GPT to JSON" },
            { label: "Verify pass", note: "or it reports it could not check" },
          ],
        },
      ],
    },

    techNotes: [
      {
        title: "A specialist model first, a general one only when it hesitates",
        text: "PlantNet is built for this one job and beats a general model at it. Chaining them the other way round - general model first - made both answers worse, so GPT is the fallback rather than the front door, and its answer is only trusted above a threshold.",
      },
      {
        title: "Uncertainty is a screen, not a log line",
        text: "A wrong species makes every sentence after it wrong, so the confidence tier is rendered: the percentage, a plain warning, and a retake button. Hiding a 47% match behind a confident-looking headline would be the most damaging thing this app could do.",
      },
      {
        title: "No provider key reaches the phone",
        text: "The app talks to one API and nothing else, so the keys for PlantNet, OpenAI, Places, Firecrawl and Tavily exist only on the server. The gate can run in log mode first, which matters because enforcing before the shipped builds carry the header locks every install out of its own API.",
      },
      {
        title: "The scraper is graded, not trusted",
        text: "Retrieval and price extraction are scored offline against captured pages and hand-written labels, never against the scraper's own output. The set that matters most is the quiet one - 133 pages where the right answer is 'this shop does not have it' and a false positive would put a wrong price in front of someone.",
      },
      {
        title: "Hebrew is a build, not a translation layer",
        text: "Every string lives in one of two copy files, the layout is really right-to-left rather than a mirrored English one, and an existing diagnosis is translated by the API on demand rather than being re-generated in the other language.",
      },
      {
        title: "Dead code fails the build",
        text: "Unused imports, locals and parameters are type errors, and both projects - the app and the server - are typechecked. CI runs the typecheck, both test suites and a Docker build on every pull request with no secrets at all, so a fork's PR runs the whole thing.",
      },
    ],

    metrics: [
      { value: "1,279", label: "automated tests, run on every push" },
      { value: "60", label: "pull requests merged into main" },
      { value: "5", label: "external providers, all behind one gated API" },
    ],

    structure: [
      { path: "App.tsx", note: "Expo entry and the navigation stack" },
      { path: "src/screens/", note: "scan, diagnosis, plants, nurseries, account" },
      { path: "src/lib/", note: "pure logic, a test beside every module" },
      { path: "src/services/", note: "the stateful edges: plants, auth, media" },
      { path: "server/", note: "the API: diagnose, care plans, gate, jobs" },
      { path: "scraper/", note: "nursery search: fingerprint, retrieve, price" },
      { path: "scripts/", note: "offline scoring against labelled fixtures" },
      { path: "supabase/migrations/", note: "schema applied to the live project" },
      { path: "docs/api-site/", note: "the published API documentation site" },
    ],

    links: [
      { label: "Repo", href: `${GH}/PlantAI` },
      { label: "API docs", href: "https://plantai-api-docs.vercel.app", kind: "site" },
    ],

    demo: {
      href: "https://drive.google.com/file/d/1mQvBtNVn33gXgSLgAVYQskQHPVO87My5/view?usp=sharing",
      label: "Watch the full walkthrough",
      note: "9 minutes, screen recorded - Google Drive",
    },

    cover: {
      src: "/projects/plantai-sick-plant.webp",
      alt: "A monstera with damaged, yellowing leaves, the kind of photo the app diagnoses",
    },

    coverArt: {
      src: "/projects/plantai-logo.webp",
      alt: "PlantAI app icon: a white monstera leaf on a teal rounded-square background",
      fit: "contain",
      transparent: true,
    },

    /* Captured on an iPhone 17 Pro simulator against the live API, signed in
       to my own account - the plants, prices and shop names are real. Each
       screen exists twice because the app follows the device appearance; the
       page shows whichever matches the site's theme. */
    showcase: [
      {
        light: "/projects/plantai/diagnosis-light.webp",
        dark: "/projects/plantai/diagnosis-dark.webp",
        label: "Diagnose",
        note: "What it is, how it is doing, and what it found wrong.",
        alt: "A diagnosis screen: a photo of an Anthurium clarinervium with yellowing leaves, a 'moderate decline' badge, the species name, and a list of the issues the model found",
      },
      {
        light: "/projects/plantai/care-light.webp",
        dark: "/projects/plantai/care-dark.webp",
        label: "Care",
        note: "A schedule per plant, written for the medium it grows in.",
        alt: "A care schedule screen: watering every four to seven days with advice for a chunky aroid mix, feeding every ten days, and repotting every eighteen months",
      },
      {
        light: "/projects/plantai/deliver-light.webp",
        dark: "/projects/plantai/deliver-dark.webp",
        label: "Find",
        note: "Live prices from Israeli nurseries that deliver.",
        alt: "Nursery results for Monstera Deliciosa: a shop logo, an in-stock badge, a price in shekels, two size options and an order button",
      },
    ],

    tour: [
      {
        light: "/projects/plantai/home-light.webp",
        dark: "/projects/plantai/home-dark.webp",
        label: "Today",
        note: "The greeting, the garden at a glance, and what is due.",
        alt: "The home screen: a greeting, a card reading 'keep your plants thriving today' with a diagnose button, a photo of the user's plants, and upcoming tasks",
      },
      {
        light: "/projects/plantai/portfolio-light.webp",
        dark: "/projects/plantai/portfolio-dark.webp",
        label: "Library",
        note: "Every plant, what it needs this week, and bulk actions.",
        alt: "The plant library: thirteen plants, a 'due this week' list of four waterings, buttons to diagnose all or water all, and filter chips",
      },
      {
        light: "/projects/plantai/treatment-light.webp",
        dark: "/projects/plantai/treatment-dark.webp",
        label: "Treatment",
        note: "Each step, and a shortcut to buy what it needs.",
        alt: "A treatment plan: three steps with advice, each with a button to find the product it needs at a nearby nursery, above a growing-medium picker",
      },
      {
        light: "/projects/plantai/calendar-light.webp",
        dark: "/projects/plantai/calendar-dark.webp",
        label: "History",
        note: "Water, food, repotting, leaves and photos on one calendar.",
        alt: "A watering history screen: ten waterings logged, filter chips per kind of event, a September calendar with five marked days, and a list of recent entries",
      },
      {
        light: "/projects/plantai/pickup-light.webp",
        dark: "/projects/plantai/pickup-dark.webp",
        label: "Pick up",
        note: "Nurseries nearby, with distance, hours and stock.",
        alt: "A nursery card in the pick-up tab: a Hebrew shop name, a price, a rating out of five, the address, opening hours, and call, directions and visit buttons",
      },
      {
        light: "/projects/plantai/map-light.webp",
        dark: "/projects/plantai/map-dark.webp",
        label: "Map",
        note: "The same results as pins, around where you are.",
        alt: "The same nursery results shown as pins on a map of the Tel Aviv area",
      },
      {
        light: "/projects/plantai/hebrew-home-light.webp",
        dark: "/projects/plantai/hebrew-home-dark.webp",
        label: "עברית",
        note: "The Hebrew build is genuinely right-to-left.",
        alt: "The home screen in Hebrew: the greeting, the garden card and the tab bar all mirrored to a right-to-left layout",
      },
      {
        light: "/projects/plantai/hebrew-diagnosis-light.webp",
        dark: "/projects/plantai/hebrew-diagnosis-dark.webp",
        label: "Translated",
        note: "The same diagnosis, translated by the API on demand.",
        alt: "The same Anthurium diagnosis in Hebrew: the assessment, the issues found and the treatment plan, all in right-to-left Hebrew",
      },
    ],

    /* Cut from a 9-minute walkthrough recorded on 2026-09-22 against the live
       API. Three real moments, no speed-up: the wait for the analysis is the
       actual wait, and the nursery results are the live search, not a fixture.
       The caption carries the two things the footage would otherwise oversell. */
    media: [
      {
        kind: "video",
        src: "/video/plantai-demo.mp4",
        poster: "/video/plantai-demo-poster.webp",
        portrait: true,
        alt: "Screen recording of PlantAI: a photo is picked and analysed, a diagnosis names the species with a confidence score, and a nursery search returns Israeli shops with prices in shekels",
        caption:
          "Seventy-three seconds from a real run, at real speed: a photo goes in, the analysis takes about twelve seconds, and the diagnosis comes back - opening, as it happens, on a 47% species match and the warning that goes with it. Then the nursery search, live against the shops: prices from the ones that deliver, then the ones you can drive to. Nothing here is a fixture, and the full nine-minute walkthrough is linked at the top of this page.",
      },
      /* The Trello board at hand-in, cropped to the board itself. Not app
         output - it is how the work was run - so the caption says that, and
         says which of the visible cards did not ship, since the code is what
         this page vouches for. */
      {
        src: "/projects/plantai/kanban-board.webp",
        alt: "The PlantAI Trello board: a pinned legend column decoding the card codes, a Done column of 96 cards, and empty In Progress and Backlog columns",
        fit: "contain",
        caption:
          "Not what the app produces - how it was built. Every idea, bug and fix went into the backlog first, coded by kind (A architecture, B build step, E enhancement, H hygiene), milestone and priority, and was pulled through one card at a time; 96 cards ended in Done, with verification and investigation as cards of their own. Done also holds work closed out rather than shipped: the two newest cards, a server-side species catalog and cloud sync for the growth journal, are not in the code - the catalog is still bundled in the app, and the journal stays on the phone.",
      },
    ],

    stack: [
      {
        label: "Mobile",
        items: [
          "Expo SDK 56",
          "React Native 0.85",
          "React Navigation",
          "Reanimated",
          "expo-sqlite",
          "react-native-maps",
        ],
      },
      { label: "API", items: ["Node 26", "TypeScript", "Docker", "Render"] },
      { label: "Data", items: ["Supabase Postgres", "Auth", "Storage"] },
      {
        label: "AI & search",
        items: ["PlantNet", "OpenAI", "Google Places", "Firecrawl", "Tavily"],
      },
      { label: "Quality", items: ["GitHub Actions", "node:test", "Jest", "RNTL"] },
    ],

    honestly:
      "It is a proof of concept, not a product. It runs from Expo builds on my own phone and on the simulator, it is on neither store, and it has never had a user besides me. A diagnosis is a model reading one photo: the app shows how sure it is and says when it is not, but it can still be confidently wrong, and every treatment below that line assumes the species was right. The nursery search is the weakest part - reading live shops takes 30 to 90 seconds, some shops refuse the server's datacentre address and answer only from a home connection, so a shop that works when I test locally can fail in production. And the growth journal is still device-only: the plants, their photos and their logs follow the account, the journal does not.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "table-tennis-analyzer",
    title: "Table Tennis Analyzer",
    accent: { dark: "#5fd4d0", light: "#0a6b67" },
    tagline: "Turns broadcast match footage into player tracking, score charts, and heatmaps",
    summary:
      "Give it a table tennis video and it returns an annotated replay, a score chart read straight off the scoreboard, and a position heatmap, with no manual tagging.",
    year: "2026",
    tags: ["Computer Vision", "YOLOv8", "OCR", "React"],

    what: "Feed it a table tennis video and it produces match analytics without anyone tagging events by hand. It tracks both players and the ball, reads the scoreboard directly off the screen, and returns an annotated replay, a score progression chart and a position heatmap. A small React page pulls those outputs together into a match recap.",

    architecture: [
      {
        title: "Track the players",
        text: "YOLOv8-pose gives full skeletons rather than boxes. The table splits the frame, so the leftmost and rightmost centroids identify the two players without needing a tracker with identity memory.",
      },
      {
        title: "Detect the ball with a custom model",
        text: "Frames are extracted from source video, labelled in Roboflow, and used to train a dedicated YOLO detector. This is the part that decides whether the whole pipeline works.",
      },
      {
        title: "Read the scoreboard",
        text: "EasyOCR runs on a cropped scoreboard region, sampled every N frames rather than every frame, and reconstructs the score over time.",
      },
      {
        title: "Throw out the frames that lie",
        text: "A validity check drops replays, crowd shots and graphics before they inject nonsense readings, and a frozen-frame detector ends the pass early instead of grinding through a static end card.",
      },
      {
        title: "Collapse to one series",
        text: "Readings become a single monotonic number, games won times ten plus points, which makes the chart trivial to plot and makes a bad OCR read obvious as a spike.",
      },
      {
        title: "Render the outputs",
        text: "Ball trails are coloured blue to yellow to red by inferred speed. A second pass goes back over the segment and cuts a 15 second clip around the fastest shot.",
      },
    ],

    diagram: {
      caption:
        "Three passes run over the same footage and answer different questions. The validity filter sits between detection and output so replays and crowd shots never reach the score series.",
      rows: [
        { nodes: [{ label: "Match video" }] },
        {
          edge: "three passes",
          nodes: [
            { label: "YOLOv8-pose", note: "both players" },
            { label: "Custom YOLO", note: "the ball" },
            { label: "EasyOCR", note: "scoreboard, every N frames" },
          ],
        },
        {
          edge: "discard non-gameplay",
          nodes: [{ label: "Validity filter", note: "replays, crowd, graphics" }],
        },
        {
          edge: "collapse to one series",
          nodes: [{ label: "(games x 10) + points", note: "monotonic, spikes = bad reads" }],
        },
        {
          nodes: [
            { label: "Annotated video", note: "skeletons, speed-coloured trail" },
            { label: "Score chart" },
            { label: "Position heatmap" },
          ],
        },
      ],
    },

    techNotes: [
      {
        title: "The ball needed a custom detector",
        text: "A table tennis ball is a handful of pixels moving fast enough to motion-blur. No off-the-shelf model finds it reliably, so building a dataset was unavoidable.",
      },
      {
        title: "OCR instead of rally detection",
        text: "The score is already rendered on screen every frame. Reading it is a far smaller problem than inferring points from play.",
      },
      {
        title: "Sampling every N frames",
        text: "A score changes a few dozen times in a match. Running OCR on all of them is almost entirely wasted compute.",
      },
      {
        title: "Two passes for the fastest shot",
        text: "You cannot know the maximum speed until the whole segment has been scanned, so the clip is cut on a second pass.",
      },
    ],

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

    links: [{ label: "Repo", href: `${GH}/TableTennisAnalyzer` }],

    cover: {
      src: "/projects/tt-annotated-97.webp",
      alt: "Annotated match footage: pose skeletons on both players, and a speed-coloured ball trail across the table",
    },

    coverArt: {
      src: "/projects/tabletennis-cover-art.webp",
      alt: "Stylized cover art: a 'TABLE TENNIS ANALYZER' UI mockup with tracking and stats panels over a court diagram",
    },

    media: [
      {
        src: "/projects/tt-annotated-97.webp",
        alt: "Annotated output with pose skeletons, per-player confidence and a ball trail",
        caption:
          "The annotated pass. Both players tracked with YOLOv8-pose, boxed with a confidence score, and the ball trail coloured by inferred speed. The umpire is detected too, which is why players are assigned by leftmost and rightmost rather than by any-person.",
      },
      {
        src: "/projects/tt-annotated-100.webp",
        alt: "A later frame of the annotated output during a rally",
        caption:
          "Three seconds later. The trail redraws every frame from the custom ball detector, which is the part no off-the-shelf model could do.",
      },
      {
        src: "/projects/tt-heatmap.webp",
        alt: "Position heatmap showing where each player stood over the whole match",
        caption:
          "Every tracked position for the match, aggregated. Two clear hot zones: each player has a home spot they keep returning to.",
      },
      {
        src: "/projects/tt-recap.webp",
        alt: "The match recap web app showing a games-over-time chart",
        caption:
          "The React recap page reading the exported CSV. The games-over-time line comes from the scoreboard OCR; the per-rally chart below it is reconstructed from published set scores, not read off the video.",
      },
    ],

    stack: [
      { label: "Vision", items: ["Ultralytics YOLOv8", "OpenCV", "EasyOCR"] },
      { label: "Data", items: ["NumPy", "SciPy", "Matplotlib", "Roboflow"] },
      { label: "Frontend", items: ["Vite", "React", "TypeScript", "Chart.js"] },
    ],

    honestly:
      "I no longer have the trained ball detector. It was not committed and the local copy is gone, so the pipeline cannot be re-run end to end without training a new one from the labelled dataset. Everything shown here is output it produced while it existed. No automated tests either: the pipeline was validated by watching the annotated video, which catches real errors but is not a substitute for a test suite.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "automations",
    title: "Workflow Automations",
    accent: { dark: "#ff92ab", light: "#ab2547" },
    tagline: "Two bots built to learn workflow automation, running on my own n8n Cloud account",
    summary:
      "A bilingual Telegram grocery-list bot backed by Postgres, and a flight price monitor that watches a Google Sheet wishlist and alerts when fares move. Both were built to learn the tooling and run for my own use - no other users.",
    year: "2025",
    tags: ["n8n", "Telegram", "Supabase", "Amadeus API"],

    what: "Two workflow bots built on n8n Cloud as a way to learn the tooling. They run on my own account, for my own use, with no users besides me. One is a Telegram bot for a shared grocery list that takes commands in English and Hebrew and keeps state in Postgres. The other watches a Google Sheet of flight routes and alerts when Amadeus fares move.",

    architecture: [
      {
        group: "Grocery Bot",
        title: "Parse the command",
        text: "A Telegram trigger feeds a switch on add and remove, in English and Hebrew. Text is normalised for case and stray whitespace so the same item does not end up stored twice.",
      },
      {
        group: "Grocery Bot",
        title: "Persist to Postgres",
        text: "Supabase holds the list with an identity primary key, UTC timestamps and a status column, so removed items are marked rather than deleted and the history stays intact.",
      },
      {
        group: "Flight Monitor",
        title: "Read the wishlist",
        text: "Routes and target dates come from a Google Sheet, which makes the whole thing editable by someone who will never open n8n.",
      },
      {
        group: "Flight Monitor",
        title: "Fan out around each date",
        text: "Each row expands into up to seven Amadeus searches covering plus or minus three days, since flying a day either side is often much cheaper. Past dates are dropped and the original date is flagged.",
      },
      {
        group: "Flight Monitor",
        title: "Diff against the last run",
        text: "A parallel branch pulls the previous results, renames fields to avoid collisions, merges the two sets, then routes through conditionals to either fire an alert or quietly upsert the row.",
      },
    ],

    diagram: {
      caption:
        "The flight monitor, which is the one with real shape. The branch that reads the previous run is what turns a scheduled search into an alert, instead of the same fare every morning.",
      rows: [
        { nodes: [{ label: "Schedule trigger" }] },
        { edge: "read wishlist", nodes: [{ label: "Google Sheet", note: "routes and dates" }] },
        {
          edge: "one row becomes seven",
          nodes: [{ label: "Amadeus search", note: "plus or minus three days" }],
        },
        {
          edge: "compare",
          nodes: [
            { label: "This run" },
            { label: "Previous run", note: "read from the sheet", dim: true },
          ],
        },
        {
          edge: "route on the difference",
          nodes: [
            { label: "Alert", note: "price moved" },
            { label: "Upsert quietly", note: "nothing changed" },
          ],
        },
      ],
    },

    techNotes: [
      {
        title: "The diff is the whole point",
        text: "Without comparing against the previous run, a price monitor is just a thing that emails you the same fare every morning.",
      },
      {
        title: "A spreadsheet as the interface",
        text: "Using Sheets for input means the config is editable by anyone, with no deploy and no UI to build.",
      },
      {
        title: "Soft deletes",
        text: "The status column keeps removed items queryable, which costs nothing and makes the data worth keeping.",
      },
    ],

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

    links: [
      { label: "Grocery Bot repo", href: `${GH}/Grocery-Bot` },
      { label: "Flight Monitor repo", href: `${GH}/n8n_Flight_Agent` },
    ],

    cover: {
      src: "/projects/n8n-flight-workflow.webp",
      alt: "The n8n workflow graph for the flight price monitor",
      fit: "contain",
    },

    // Square card art, like the other projects: both real n8n canvases,
    // trimmed and stacked. A single 1400x396 graph was a thin strip in a
    // square card.
    coverArt: {
      src: "/projects/automations-cover-art.webp",
      alt: "Both n8n workflow graphs stacked: the flight price monitor above, the Telegram grocery bot below",
    },

    media: [
      {
        src: "/projects/n8n-grocery-workflow.webp",
        alt: "Grocery bot workflow graph in n8n",
        caption: "Grocery Bot: Telegram trigger through command parsing to Postgres.",
        fit: "contain",
      },
      {
        src: "/projects/n8n-flight-workflow.webp",
        alt: "Flight price monitor workflow graph in n8n",
        caption: "Flight monitor: sheet read, date fan-out, Amadeus search, diff against last run.",
        fit: "contain",
      },
    ],

    stack: [
      { label: "Platform", items: ["n8n Cloud", "JavaScript code nodes"] },
      { label: "Grocery Bot", items: ["Telegram Bot API", "Supabase", "PostgreSQL"] },
      { label: "Flight Monitor", items: ["Amadeus API", "Google Sheets"] },
    ],

    honestly:
      "These are learning projects, not products. They were built to understand workflow tooling, they run on my own n8n account for my own use, and they have never had a user other than me - so nothing here should be read as production traffic. They are also low-code: most of the logic lives in the n8n graph rather than in code I wrote, and the hand-written JavaScript is under a hundred lines across both. I include them for the shape of the problem, particularly the diff against the previous run that turns a scheduled search into an alert, not as a demonstration of engineering depth.",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
