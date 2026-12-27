# JetBrains Junie Guidelines — StrataPulse Esports Copilot

## Project Architecture
- Runtime: Zero-dependency Node.js ESM (`>= 20`) + self-contained static browser console under `docs/`.
- Authoritative analytics & GRID adapter code lives in `src/engine/*.mjs`.
- Always run `npm run build` after modifying any file under `src/engine/` so `docs/engine/` stays byte-identical for GitHub Pages deployment.

## Coding & Verification Standards
1. **Zero Hardcoded Secrets**: Never commit a GRID `x-api-key`. Live GRID endpoints must always read credentials from runtime user input or `process.env.GRID_API_KEY`.
2. **Deterministic Analytics**: All win-probability, Fearless Draft depletion, ban/pick recommendation, and coaching drill functions in `src/engine/` must be pure, deterministic, and side-effect free.
3. **Mandatory Verification Command**: Before concluding any task, run:
   ```sh
   npm run verify
   ```
   All tests in `tests/*.test.mjs` must pass with 0 failures and 0 skipped tests.
4. **GRID Schema Fidelity**: Keep `src/engine/grid_client.mjs` and `src/engine/schema.mjs` aligned with official GRID Central Data (`api-op.grid.gg/central-data/graphql`), Series State (`api-op.grid.gg/live-data-feed/series-state/graphql`), and File Download (`api.grid.gg/file-download`) schemas.
5. **Accessibility & UI Craft**: Keep `docs/index.html` semantic (native `<dialog>`, accessible `role="tablist"`, semantic `<table>` with sticky headers) and free of external paid runtime dependencies.
