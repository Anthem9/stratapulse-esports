#!/usr/bin/env node
/**
 * Deterministic zero-dependency builder that syncs src/engine/* into docs/engine/*
 * and guarantees docs/.nojekyll exists so GitHub Pages serves StrataPulse cleanly
 * with zero external build tools or paid backends.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcEngineDir = path.join(rootDir, 'src', 'engine');
const docsDir = path.join(rootDir, 'docs');
const docsEngineDir = path.join(docsDir, 'engine');

fs.mkdirSync(docsEngineDir, { recursive: true });

const files = fs.readdirSync(srcEngineDir).filter((f) => f.endsWith('.mjs')).sort();
for (const file of files) {
  const srcPath = path.join(srcEngineDir, file);
  const dstPath = path.join(docsEngineDir, file);
  fs.copyFileSync(srcPath, dstPath);
}

const nojekyllPath = path.join(docsDir, '.nojekyll');
if (!fs.existsSync(nojekyllPath)) {
  fs.writeFileSync(nojekyllPath, '', 'utf8');
}

console.log(`Synced ${files.length} engine modules into docs/engine/ (${files.join(', ')})`);
