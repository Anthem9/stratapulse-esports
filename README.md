# StrataPulse — Esports Fearless Draft, Macro Win-Probability & GRID Telemetry Copilot

Built for the **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026**:
- **Primary Track**: Category 2 — League of Legends (Macro Scouting & Fearless Draft Management)
- **Secondary Multi-Title Support**: VALORANT & Game Changers Tactical Economy, Utility & Operator Profiler
- **Bonus Prize Target**: Best AI-Powered Workflow Story ($1,000) — see [`JETBRAINS_AI_WORKFLOW.md`](JETBRAINS_AI_WORKFLOW.md)

StrataPulse replaces fragmented coach spreadsheets with a fast, zero-backend, GitHub Pages-deployable tactical console and CLI powered by an official **GRID Esports GraphQL & File Download** adapter.

---

## Key Capabilities

1. **Interactive Bo3/Bo5 Hard & Soft Fearless Draft Engine**
   - Tracks 20-step official tournament pick/ban order across Games 1–5 with Hard Fearless, Soft Fearless, and Standard rulesets.
   - Real-time **Role-Depth Depletion Matrix** flags `CRITICAL` (`<= 1` comfort pick left) and `PINCHED` (`<= 2`) opponent roles between games (e.g., spotting an opponent's Jungle pool exhaustion entering Game 4).
   - Live **Ban & Counter-Pick Intelligence** ranks target bans and balanced counter-picks (with emergency meta fallback when comfort pools run dry).

2. **Calibrated Win-Probability, Economy & Interactive Tactical Minimap**
   - **League of Legends**: Time-scaled logistic win-probability engine weighting *effective* gold (penalizing unspent pocket gold before objective spawns), XP, structures, Voidgrubs, Dragons, Soul, Atakhan, Baron, Elder, and vision control.
   - **Interactive Canvas Minimap & SVG Curve**: Scrub minute-by-minute (`00:00` to Nexus) or click any detected inflection swing (`|ΔWP| >= 7.5%`) to jump straight to Baron flips, Atakhan vision traps, and unspent-gold fights.
   - **VALORANT & Game Changers Mode**: Round-by-round economy curve, site hit distribution, First Blood conversion, post-plant win rate, and an **Operator / Sniper Tendency Profiler** with Ascent tactical sightline overlays.

3. **Automated Scrim Drill Prescriptions & Exportable Scouting Dossiers**
   - Deterministically converts detected telemetry leaks (e.g., `4,120g` unspent pocket gold at 20:00, river vision collapse at 22–24m, or `A-Main` Operator predictability) into repeatable scrim exercises with measurable KPI targets.
   - One-click export to **Coach-Ready Markdown** or **Schema-Validated JSON (`v1.0.0`)**.

4. **Pluggable Official GRID Esports Adapter (`$0.00` Judge Demo Ready)**
   - Works out-of-the-box with bundled pro-format GRID-compatible LoL Bo5/Bo3 and VALORANT VCT series — zero API key or paid service required for immediate testing.
   - Connects cleanly to official GRID endpoints (`api-op.grid.gg/central-data/graphql`, `api-op.grid.gg/live-data-feed/series-state/graphql`, `api.grid.gg/file-download`) or ingests local GRID Series State JSON / Events JSONL files directly in browser or CLI.

---

## Quick Start (Zero External Dependencies)

Requires **Node.js `>= 20`** (zero `npm install` packages needed).

```bash
# 1. Sync browser engine modules into docs/ and run the full automated test suite
npm run verify

# 2. Launch the local static console (identical to GitHub Pages deployment)
npm run serve
# Open http://127.0.0.1:4173

# 3. Run the Scouting Dossier CLI directly
npm run cli -- --series c9-tl-lta-bo5-fearless --format md
npm run cli -- --series c9-sen-vct-ascent --format json
```

---

## JetBrains IDE Integration (`.idea/`-Free Reproducible Setup)

Open the project folder directly in **WebStorm, PyCharm (Community/Pro), or IntelliJ IDEA (Community/Ultimate)**:
- **Run Configurations** (`.run/`):
  - `StrataPulse Test Suite` — executes all automated tests via `scripts/run-tests.mjs`.
  - `StrataPulse Build Pages` — syncs `src/engine/` into `docs/engine/` for GitHub Pages.
  - `StrataPulse Scouting CLI` — outputs a Cloud9 vs Team Liquid Fearless scouting dossier.
  - `StrataPulse Local Console` — starts the local preview server on port `4173`.
- **JetBrains HTTP Client** (`jetbrains/grid-api.http`): Ready-to-run GraphQL & File Download requests for official GRID Esports APIs using gitignored `http-client.private.env.json`.
- **JetBrains Junie Guidelines** (`.junie/guidelines.md`): Project architecture rules and mandatory `npm run verify` gate.

---

## Project Structure

```text
├── .junie/guidelines.md             # JetBrains Junie project engineering rules
├── .run/*.run.xml                   # Portable JetBrains Run Configurations
├── jetbrains/grid-api.http          # Native JetBrains HTTP Client GRID GraphQL queries
├── src/
│   ├── cli.mjs                      # Scouting dossier & telemetry CLI
│   └── engine/
│       ├── datasets.mjs             # Bundled GRID-format LoL Bo5/Bo3 & VALORANT series + 70-champ catalog
│       ├── schema.mjs               # Schema validator + GRID Series State & Events JSONL normalizer
│       ├── analytics.mjs            # Calibrated LoL win-prob + VALORANT economy/Operator profiler
│       ├── fearless_draft.mjs       # Hard/Soft Fearless Bo5 draft state machine & ban/pick scorer
│       ├── coaching_drills.mjs      # Telemetry-to-scrim drill generator
│       ├── dossier_export.mjs       # JSON v1.0.0 & Markdown dossier exporter
│       └── grid_client.mjs          # Official GRID GraphQL/REST client with Open Access rate guard
├── scripts/
│   ├── build-pages.mjs              # Deterministic docs/ builder
│   ├── run-tests.mjs                # Portable test runner for JetBrains Run Configs
│   └── serve.mjs                    # Local static server for docs/
├── tests/                           # 100% automated node --test verification suite
├── docs/                            # Self-contained GitHub Pages static web console
├── JETBRAINS_AI_WORKFLOW.md         # $1,000 Best AI-Powered Workflow Story write-up
├── TARGET_VERIFICATION.json         # Live verified hackathon rules & eligibility log
├── VERIFICATION_LOG.txt             # Automated test & smoke-check verification output
└── SUBMISSION_GUIDE.md              # Devpost fields & <2 min demo video storyboard
```

## License
MIT — see [`LICENSE`](LICENSE).
