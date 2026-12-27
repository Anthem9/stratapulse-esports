# JetBrains & AI-Powered Engineering Workflow Story

> Prepared for the **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** — targeting the **$1,000 Best AI-Powered Workflow Story** bonus prize alongside **Category 2: League of Legends**.

## Why Traditional Esports Tools Break Under Fearless Draft Pressure

Coaching staff preparing between Games 3 and 4 of a Best-of-5 Hard Fearless Draft series have roughly **8 minutes** to reconcile three disconnected worlds:
1. **30+ locked-out champions** across prior games and which enemy role is now pinched to 1–2 comfort picks;
2. **Macro telemetry leaks** from the previous game (unspent pocket gold before Baron, river vision collapse, Atakhan turn mistakes);
3. **Structured GRID Esports JSON/GraphQL feeds** that normally require bespoke data-engineering scripts to turn into coach-readable prep sheets.

Our engineering goal was to build **StrataPulse** as a zero-backend, zero-paid-dependency coaching console that runs identically in a static browser (GitHub Pages) and a local CLI, while shipping first-class **JetBrains IDE + Junie** workflow automation from commit one.

---

## Our 4-Stage JetBrains + AI Engineering Architecture

### Stage 1: Contract-First Guardrails with `.junie/guidelines.md`
Before writing feature code, we authored [`.junie/guidelines.md`](.junie/guidelines.md) to constrain every AI-assisted iteration inside JetBrains IDEs (WebStorm / IntelliJ IDEA / PyCharm):
- **Single-source pure ESM engine** (`src/engine/*.mjs`) synced deterministically into `docs/engine/*.mjs` via `scripts/build-pages.mjs` so browser behavior and Node test behavior can never diverge.
- **Zero hardcoded secrets** rule enforced by automated tests scanning `docs/` and `src/` for leaked API keys or external paid dependencies.
- **Mandatory verification gate** (`npm run verify`) required after every module edit.

### Stage 2: Native JetBrains HTTP Client for GRID GraphQL Prototyping (`jetbrains/grid-api.http`)
Instead of switching to external Postman/Insomnia clients or exposing API tokens in shell history, we built [`jetbrains/grid-api.http`](jetbrains/grid-api.http) directly for the **JetBrains HTTP Client**:
- Queries `https://api-op.grid.gg/central-data/graphql` (`Titles`, `AllSeries`), `https://api-op.grid.gg/live-data-feed/series-state/graphql` (`SeriesState`), and `https://api.grid.gg/file-download/events/grid/series/{id}`.
- Reads `{{apiKey}}` from a gitignored `http-client.private.env.json` file, keeping credentials strictly off disk in version control.
- The exact GraphQL queries verified in `grid-api.http` are shared verbatim in `src/engine/grid_client.mjs` and displayed in StrataPulse's in-app GRID schema inspector.

### Stage 3: Modular AI-Assisted Decomposition with Strict Unit Oracles
Using JetBrains AI / Junie-style task slicing, we isolated StrataPulse into seven small, pure, testable ES modules rather than one monolithic script:
1. `schema.mjs` — validates datasets, normalizes GRID `seriesState` GraphQL responses, and parses GRID `events.jsonl` streams.
2. `analytics.mjs` — computes time-scaled LoL logistic win-probability (penalizing unspent pocket gold at 35% combat weight), detects inflection points (`|ΔWP| >= 7.5%`), and runs VALORANT round economy + Operator sightline tendency profiling.
3. `fearless_draft.mjs` — enforces official 20-step tournament pick/ban order across Hard Fearless, Soft Fearless, and Standard rulesets, computes role-depth depletion pinches, and scores target bans and counter-picks.
4. `coaching_drills.mjs` — deterministically maps telemetry leaks into repeatable scrim drills with measurable target KPIs.
5. `dossier_export.mjs` — builds schema-validated `v1.0.0` JSON dossiers and coach-ready Markdown prep sheets.
6. `grid_client.mjs` — pluggable dependency-injected GRID API client with an Open Access rate-limit guard (`<= 20 req/min`).
7. `datasets.mjs` — authentic pro-format LoL Bo5 Hard Fearless, LoL Bo3 Fast-Tempo, and VALORANT VCT Ascent telemetry datasets.

Every mathematical invariant (e.g., monotonicity of win probability with gold/baron/soul leads, Hard vs Soft Fearless lockout legality, rate-limit enforcement, and `docs/` self-containment) is locked down by an automated `node --test` suite executed directly from JetBrains Run Configurations.

### Stage 4: `.idea/`-Free Reproducible JetBrains Run Configurations (`.run/`)
Rather than committing noisy `.idea/workspace.xml` files, we committed four portable JetBrains `.run/*.run.xml` configurations:
- **`StrataPulse Test Suite`** — runs the full automated verification suite (`node --test tests/*.test.mjs`).
- **`StrataPulse Build Pages`** — syncs `src/engine/*.mjs` into `docs/engine/` and verifies `docs/.nojekyll`.
- **`StrataPulse Scouting CLI`** — prints a complete Cloud9 vs Team Liquid Markdown scouting dossier to the IDE Run Console.
- **`StrataPulse Local Console`** — launches the zero-dependency local HTTP server (`http://127.0.0.1:4173`) for instant live preview.

Any Cloud9 engineer or hackathon judge opening the repository in **PyCharm Community, IntelliJ IDEA Community, or WebStorm** gets one-click Run/Test/Build targets immediately at **$0.00 cost**.

---

## Measurable Workflow Impact

| Metric | Manual Spreadsheet & Ad-Hoc Script Workflow | StrataPulse + JetBrains AI Workflow |
| :--- | :--- | :--- |
| Between-game Bo5 Fearless pool audit | 6–10 minutes manual tracking across 30+ picks | **< 2 seconds** live automatic pinch alerts |
| GRID JSON to Coach Markdown prep sheet | Custom one-off notebook per series | **1 click** in browser or 1 JetBrains Run Config |
| External runtime dependencies / paid APIs | Heavy npm/Python stacks + required keys | **0 npm dependencies**, `$0.00` static GitHub Pages |
| Regression confidence during rapid sprints | Manual browser clicking | **100% automated `node --test` suite** on every edit |
