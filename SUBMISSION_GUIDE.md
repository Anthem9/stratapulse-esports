# Devpost Submission Guide — Cloud9 x JetBrains: Sky's The Limit Hackathon 2026

> Ready-to-paste Devpost copy, category nominations, and `< 2 min` demo video storyboard for **StrataPulse**.

---

## 1. Devpost Track & Prize Selection
- **Primary Category**: **Category 2: League of Legends** ($6,000 1st + GDC Festival Pass & travel / $2,000 2nd)
- **Opt-In Bonus Prize**: **Best AI-Powered Workflow Story** ($1,000 USD) — reference `JETBRAINS_AI_WORKFLOW.md`, `.junie/guidelines.md`, `.run/`, and `jetbrains/grid-api.http`.

---

## 2. Ready-to-Paste Devpost Project Fields

### Project Name
`StrataPulse`

### Tagline (<= 140 chars)
`Zero-backend League of Legends Fearless Draft & macro win-probability coaching copilot powered by GRID telemetry and JetBrains tooling.`

### Built With (Tags)
`jetbrains`, `webstorm`, `junie`, `jetbrains-http-client`, `grid-esports-api`, `graphql`, `javascript`, `nodejs`, `html5-canvas`, `svg`, `github-pages`

### Inspiration
Between Games 3 and 4 of a Best-of-5 Hard Fearless Draft series, Cloud9 coaches have under 8 minutes to synthesize 30+ locked champions, pinpoint which enemy role is running out of comfort picks, review why a Baron fight flipped, and print an actionable prep sheet. Existing workflows scatter this across manual spreadsheets, raw GRID JSON dumps, and disconnected VOD timestamps. We built **StrataPulse** to unify Fearless Draft depletion, calibrated macro win-probability telemetry, automated scrim drill generation, and official GRID API ingestion inside one instant, zero-cost coaching console.

### What It Does
- **Bo3/Bo5 Hard & Soft Fearless Draft Engine**: Enforces official 20-step pick/ban order across Games 1–5, highlights locked champions from prior maps, computes a live **Role-Depth Depletion Matrix** (flagging `CRITICAL` enemy pool chokes like UmTi's exhausted Game 4 jungle pool), and scores target bans and counter-picks with emergency meta fallback.
- **Calibrated Macro Win-Probability & Interactive Tactical Minimap**: Models League of Legends win probability using time-scaled *effective* gold (explicitly penalizing unspent pocket gold before epic spawns), XP, towers, Voidgrubs, Dragons, Soul, Atakhan, Baron, and vision control. Coaches can scrub a Canvas Summoner's Rift minimap or click any win-probability inflection swing (`|ΔWP| >= 7.5%`) to inspect the exact turning point.
- **Multi-Title VALORANT & Game Changers Module**: Switches cleanly into VCT Ascent round-by-round economy curves, First Blood conversion, post-plant discipline, and an **Operator / Sniper Tendency Profiler** showing sightline frequency.
- **Automated Coaching Drill Generator & Scouting Dossier Export**: Turns quantitative telemetry leaks into prioritized scrim drills with measurable target KPIs, exportable in one click as Coach-ready Markdown or schema-validated JSON (`v1.0.0`).
- **Pluggable GRID Esports Adapter**: Ships with realistic bundled GRID-format datasets so judges can test live immediately with zero credentials, plus full support for GRID Central Data GraphQL, Series State GraphQL, File Download Events JSONL, and drag-and-drop JSON upload.

### How We Built It (JetBrains & AI Workflow)
We built StrataPulse as a pure zero-dependency ES module engine (`src/engine/*.mjs`) synced deterministically into a static GitHub Pages bundle (`docs/`). Every stage was anchored in JetBrains tooling:
- **`.junie/guidelines.md`** enforced strict architectural invariants (pure deterministic analytics, zero hardcoded secrets, mandatory `npm run verify` gate).
- **`jetbrains/grid-api.http`** prototyped official GRID Central Data, Series State, and File Download queries inside JetBrains HTTP Client using gitignored private environment files.
- **`.run/*.run.xml`** provides four `.idea/`-free portable JetBrains Run Configurations (`Test Suite`, `Build Pages`, `Scouting CLI`, `Local Console`) so any Cloud9 engineer can open and run the repo in PyCharm/IntelliJ/WebStorm Community at `$0.00` cost.
- Full AI engineering methodology is documented in [`JETBRAINS_AI_WORKFLOW.md`](JETBRAINS_AI_WORKFLOW.md).

### Challenges We Ran Into
In deep Bo5 Hard Fearless Draft (Game 4–5), 30–40 champions are locked out before Ban Phase 1 even starts. Our automated 20-step simulation caught that once an opponent's comfort pool hits 0 (e.g., 5/5 comfort junglers locked across Games 1–3), naive comfort-only recommenders run empty. We expanded the champion catalog to 70 pro-meta champions across all 5 roles and engineered an **Emergency Meta Fallback** scorer that seamlessly surfaces best-in-slot meta denials and fills when comfort pools deplete.

### Accomplishments That We're Proud Of
- **Zero-dependency dual-runtime engine**: The exact same 7 ES modules power both the GitHub Pages browser console and the Node CLI/test suite.
- **100% automated verification**: 19 automated `node --test` cases verify win-probability monotonicity, unspent-gold combat penalties, Hard vs Soft Fearless legality, GRID GraphQL/JSONL mocking, Open Access rate limiting, dossier schema validation, and static bundle self-containment in `< 400 ms`.
- **Coach-first design**: Eliminates spreadsheet clutter and lets coaches go from raw GRID match telemetry to a printed Markdown prep sheet in under 10 seconds.

### What's Next for StrataPulse
- Live WebSocket ingestion from GRID Series Events feeds for in-scrim real-time coaching dashboards.
- Multi-series opponent scouting aggregation across an entire LTA/VCT split with automated draft-tendency clustering.
- Direct export integrations to Notion/Discord coaching channels for instant post-scrim player briefs.

---

## 3. `< 2 Minute` Demo Video Storyboard (Target: 1:45)

| Time | Visual / Screen Action | Voiceover Script |
| :--- | :--- | :--- |
| **0:00 – 0:15** | Open live GitHub Pages URL (`StrataPulse`). Show Cloud9 vs Team Liquid LTA Bo5 Game 3 loaded immediately. | "Between Games 3 and 4 of a Bo5 Hard Fearless series, Cloud9 coaches have eight minutes to dissect a macro collapse and plan a draft with 30 champions locked out. Meet StrataPulse." |
| **0:15 – 0:42** | Click the `20:00` and `24:00` yellow inflection markers on the SVG Win-Prob curve; hit **Play** on the Summoner's Rift minimap scrubber; point to the factor attribution bars (`4,120g` unspent gold, vision deficit). | "On the Macro Telemetry deck, our calibrated win-probability model penalizes unspent pocket gold and vision collapse. Clicking the 24-minute Baron flip jumps the tactical minimap straight to Team Liquid's vision trap—and shows how Loki's 28-minute Soul Point fight swung the game back." |
| **0:42 – 1:12** | Switch to the **Fearless draft** tab. Point to the Role-Depth Depletion Matrix (`UmTi 0/5 CRITICAL`). Click **Apply top suggestion** 3 times to execute Phase 1 bans/picks, then toggle **Soft Fearless** vs **Hard Fearless**. | "In the Fearless Draft engine, all 30 picks from Games 1 through 3 are locked automatically. StrataPulse flags UmTi's jungle pool as CRITICAL—zero comfort picks left—and ranks target bans and counter-picks with live AD/AP comp balance." |
| **1:12 – 1:30** | Open **Coaching drills** tab, then switch the top selector to **Cloud9 vs Sentinels (VALORANT Ascent)** to flash the Operator sightline minimap & Op profiler. Open **Dossier & GRID**, click **GRID data → Test sample GRID GraphQL payload**, then click **Export dossier**. | "Every telemetry leak automatically becomes a scrim drill with a target KPI—across both League of Legends and VALORANT Operator profiling. Coaches can ingest any official GRID GraphQL or JSONL file locally and export a complete Markdown or JSON scouting dossier in one click." |
| **1:30 – 1:45** | Show IDE view of `.junie/guidelines.md`, `jetbrains/grid-api.http`, and `.run/StrataPulse Test Suite` passing 19/19 tests in `< 400 ms`. | "Built with zero dependencies, JetBrains Run Configurations, JetBrains HTTP Client for GRID GraphQL, and 100% automated tests. StrataPulse is ready for Cloud9 today." |

---

## 4. Coordinator Pre-Submission Checklist
- [ ] Push `cloud9_jetbrains_2026/` to a public GitHub repository (`main` branch).
- [ ] Enable GitHub Pages from `main` branch -> `/docs` folder (`docs/.nojekyll` already present).
- [ ] Record `< 2 min` video following storyboard above and upload to YouTube (Unlisted or Public).
- [ ] Submit repo URL, live GitHub Pages URL, video URL, and fields above on `https://cloud9.devpost.com/` before **2027-01-12 19:00 UTC**.
