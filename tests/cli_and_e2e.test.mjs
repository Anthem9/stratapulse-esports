import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateDossierSchema } from '../src/engine/dossier_export.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cliPath = path.join(rootDir, 'src', 'cli.mjs');

test('CLI lists bundled series cleanly', () => {
  const res = spawnSync(process.execPath, [cliPath, '--list'], { cwd: rootDir, encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /c9-tl-lta-bo5-fearless/);
  assert.match(res.stdout, /c9-sen-vct-ascent/);
});

test('CLI outputs valid schema JSON scouting dossiers for LoL and VALORANT', () => {
  for (const id of ['c9-tl-lta-bo5-fearless', 'c9-fly-bo3-macro', 'c9-sen-vct-ascent']) {
    const res = spawnSync(process.execPath, [cliPath, '--series', id, '--format', 'json'], {
      cwd: rootDir,
      encoding: 'utf8'
    });
    assert.equal(res.status, 0, res.stderr);
    const parsed = JSON.parse(res.stdout);
    const check = validateDossierSchema(parsed);
    assert.equal(check.valid, true, `CLI JSON failed validation for ${id}: ${check.errors.join(', ')}`);
  }
});

test('CLI renders Markdown coaching dossier with Fearless Draft prep sheet', () => {
  const res = spawnSync(process.execPath, [cliPath, '--series', 'c9-tl-lta-bo5-fearless', '--format', 'md'], {
    cwd: rootDir,
    encoding: 'utf8'
  });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /# StrataPulse Coaching Dossier: Cloud9 vs Team Liquid/);
  assert.match(res.stdout, /## 2\. Fearless Draft Prep Sheet/);
  assert.match(res.stdout, /UmTi/);
});
