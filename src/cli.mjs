#!/usr/bin/env node
/**
 * StrataPulse CLI — Run macro analysis, Fearless Draft simulation, and coaching dossier export
 * directly from JetBrains Run Configurations or terminal.
 *
 * Usage:
 *   node src/cli.mjs --series c9-tl-lta-bo5-fearless --format md
 *   node src/cli.mjs --series c9-sen-vct-ascent --format json
 *   node src/cli.mjs --list
 */

import { BUNDLED_SERIES, getSeriesById } from './engine/datasets.mjs';
import { validateSeriesDataset } from './engine/schema.mjs';
import { analyzeSeries } from './engine/analytics.mjs';
import { createDraftSession, computeRoleDepthDepletion, recommendDraftActions } from './engine/fearless_draft.mjs';
import { generateCoachingDrills } from './engine/coaching_drills.mjs';
import { buildScoutingDossier, validateDossierSchema, renderMarkdownDossier } from './engine/dossier_export.mjs';

function parseArgs(argv) {
  const args = { series: BUNDLED_SERIES[0].id, format: 'md', list: false };
  for (let i = 2; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--list') args.list = true;
    else if (token === '--series' && argv[i + 1]) args.series = argv[++i];
    else if (token === '--format' && argv[i + 1]) args.format = argv[++i];
  }
  return args;
}

const args = parseArgs(process.argv);

if (args.list) {
  console.log('Available bundled GRID-compatible series:');
  for (const s of BUNDLED_SERIES) {
    console.log(`  - ${s.id} [${s.title.toUpperCase()}] (${s.label})`);
  }
  process.exit(0);
}

const series = getSeriesById(args.series);
const schemaCheck = validateSeriesDataset(series);
if (!schemaCheck.valid) {
  console.error('Schema validation failed:', schemaCheck.errors);
  process.exit(1);
}

const analysis = analyzeSeries(series);
let draftAudit = null;
let recs = null;
if (series.title === 'lol') {
  const session = createDraftSession(series);
  draftAudit = computeRoleDepthDepletion(session);
  recs = recommendDraftActions(session, 'blue');
}

const drills = generateCoachingDrills(series, analysis, draftAudit);
const dossier = buildScoutingDossier(series, analysis, draftAudit, recs, drills);
const dossierCheck = validateDossierSchema(dossier);
if (!dossierCheck.valid) {
  console.error('Dossier schema validation failed:', dossierCheck.errors);
  process.exit(1);
}

if (args.format === 'json') {
  console.log(JSON.stringify(dossier, null, 2));
} else {
  console.log(renderMarkdownDossier(dossier));
}
