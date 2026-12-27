import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BUNDLED_SERIES } from '../src/engine/datasets.mjs';
import { analyzeSeries } from '../src/engine/analytics.mjs';
import { createDraftSession, computeRoleDepthDepletion, recommendDraftActions } from '../src/engine/fearless_draft.mjs';
import { generateCoachingDrills } from '../src/engine/coaching_drills.mjs';
import { buildScoutingDossier, validateDossierSchema, renderMarkdownDossier } from '../src/engine/dossier_export.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('coaching drills and JSON/Markdown scouting dossiers validate across all bundled series', () => {
  for (const s of BUNDLED_SERIES) {
    const analysis = analyzeSeries(s);
    const session = s.title === 'lol' ? createDraftSession(s) : null;
    const draftAudit = session ? computeRoleDepthDepletion(session) : null;
    const recs = session ? recommendDraftActions(session, 'blue') : null;
    const drills = generateCoachingDrills(s, analysis, draftAudit);

    assert.ok(drills.length >= 2, `Expected >= 2 drills for ${s.id}`);
    const dossier = buildScoutingDossier(s, analysis, draftAudit, recs, drills);
    const check = validateDossierSchema(dossier);
    assert.equal(check.valid, true, `Dossier schema failed for ${s.id}: ${check.errors.join(', ')}`);

    const md = renderMarkdownDossier(dossier);
    assert.match(md, /# StrataPulse Coaching Dossier:/);
    assert.match(md, /## 3\. Automated Scrim Drill Prescriptions/);
  }
});

test('GitHub Pages docs/ bundle is self-contained, synced with src/engine/, and free of hardcoded secrets', () => {
  const docsDir = path.join(rootDir, 'docs');
  const srcEngineDir = path.join(rootDir, 'src', 'engine');
  const docsEngineDir = path.join(docsDir, 'engine');

  assert.equal(fs.existsSync(path.join(docsDir, '.nojekyll')), true, 'Missing docs/.nojekyll');
  assert.equal(fs.existsSync(path.join(docsDir, 'index.html')), true, 'Missing docs/index.html');
  assert.equal(fs.existsSync(path.join(docsDir, 'styles.css')), true, 'Missing docs/styles.css');
  assert.equal(fs.existsSync(path.join(docsDir, 'app.js')), true, 'Missing docs/app.js');

  const srcFiles = fs.readdirSync(srcEngineDir).filter((f) => f.endsWith('.mjs')).sort();
  for (const f of srcFiles) {
    const srcContent = fs.readFileSync(path.join(srcEngineDir, f), 'utf8');
    const dstPath = path.join(docsEngineDir, f);
    assert.equal(fs.existsSync(dstPath), true, `Missing synced docs/engine/${f}`);
    const dstContent = fs.readFileSync(dstPath, 'utf8');
    assert.equal(dstContent, srcContent, `docs/engine/${f} is out of sync with src/engine/${f}`);
  }

  // Ensure docs/app.js never imports from ../src
  const appJs = fs.readFileSync(path.join(docsDir, 'app.js'), 'utf8');
  assert.equal(appJs.includes('../src'), false, 'docs/app.js must not reference ../src outside docs/');

  // Ensure zero hardcoded API keys across src/ and docs/
  const secretPattern = /(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}|GRID_API_KEY\s*=\s*['"][^'"]+['"])/;
  for (const dir of [srcEngineDir, docsDir, docsEngineDir]) {
    for (const file of fs.readdirSync(dir)) {
      const fp = path.join(dir, file);
      if (fs.statSync(fp).isFile()) {
        const text = fs.readFileSync(fp, 'utf8');
        assert.equal(secretPattern.test(text), false, `Potential hardcoded secret found in ${fp}`);
      }
    }
  }
});
