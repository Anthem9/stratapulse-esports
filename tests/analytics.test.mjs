import test from 'node:test';
import assert from 'node:assert/strict';

import { getSeriesById } from '../src/engine/datasets.mjs';
import {
  computeLolWinProbability,
  analyzeLolSeries,
  analyzeValorantSeries
} from '../src/engine/analytics.mjs';

test('LoL win-probability model is symmetric at even state and monotonic across macro advantages', () => {
  const even = computeLolWinProbability({
    minute: 15,
    blueGold: 26000,
    redGold: 26000,
    blueXp: 32000,
    redXp: 32000,
    blueTowers: 1,
    redTowers: 1,
    blueDragons: 1,
    redDragons: 1,
    blueVoidgrubs: 3,
    redVoidgrubs: 3,
    blueVision: 70,
    redVision: 70,
    blueUnspentGold: 1000,
    redUnspentGold: 1000
  });
  assert.equal(even.blueWinProb, 0.5);
  assert.equal(even.redWinProb, 0.5);

  const goldAhead = computeLolWinProbability({
    minute: 15,
    blueGold: 30000,
    redGold: 26000,
    blueXp: 34000,
    redXp: 32000,
    blueTowers: 2,
    redTowers: 1,
    blueDragons: 2,
    redDragons: 1,
    blueVision: 85,
    redVision: 70,
    blueUnspentGold: 1000,
    redUnspentGold: 1000
  });
  assert.ok(goldAhead.blueWinProb > 0.65 && goldAhead.blueWinProb < 0.98);

  // Unspent pocket gold reduces effective combat win probability
  const unspentPenalty = computeLolWinProbability({
    minute: 20,
    blueGold: 41000,
    redGold: 39000,
    blueUnspentGold: 4500,
    redUnspentGold: 800
  });
  const spentCleanly = computeLolWinProbability({
    minute: 20,
    blueGold: 41000,
    redGold: 39000,
    blueUnspentGold: 800,
    redUnspentGold: 800
  });
  assert.ok(unspentPenalty.blueWinProb < spentCleanly.blueWinProb);
  assert.ok(unspentPenalty.effectiveGoldDiff < spentCleanly.effectiveGoldDiff);

  // Baron + Soul dramatically raise probability while staying bounded in [0.02, 0.98]
  const maxed = computeLolWinProbability({
    minute: 32,
    blueGold: 75000,
    redGold: 55000,
    blueTowers: 10,
    redTowers: 2,
    blueDragons: 4,
    redDragons: 0,
    blueSoul: true,
    blueBaronActive: true,
    blueElderActive: true,
    atakhanOwner: 'blue'
  });
  assert.ok(maxed.blueWinProb <= 0.98 && maxed.blueWinProb >= 0.95);
});

test('analyzeLolSeries detects Baron flip collapse, unspent gold leak, vision deficit, and comeback', () => {
  const series = getSeriesById('c9-tl-lta-bo5-fearless');
  const analysis = analyzeLolSeries(series);

  assert.equal(analysis.durationMin, 34);
  assert.ok(analysis.finalBlueWinProb > 0.85, 'C9 Nexus closeout should exceed 85% WP');
  assert.equal(analysis.peakUnspentGoldBlue.minute, 20);
  assert.equal(analysis.peakUnspentGoldBlue.amount, 4120);
  assert.ok(analysis.visionDeficitWindows.length >= 2, 'Should flag mid-game Baron/Atakhan vision collapse');
  assert.ok(analysis.inflections.some((i) => i.minute === 24 && i.deltaWp < -0.15), 'Should detect 24m Baron flip');
  assert.ok(analysis.inflections.some((i) => i.minute === 32 && i.deltaWp > 0.15), 'Should detect 32m comeback Baron');
});

test('analyzeValorantSeries accurately scores VCT Ascent economy, first-bloods, and Operator profiler', () => {
  const series = getSeriesById('c9-sen-vct-ascent');
  const analysis = analyzeValorantSeries(series);

  assert.equal(analysis.finalScore.blue, 13);
  assert.equal(analysis.finalScore.red, 11);
  assert.equal(analysis.curve.length, 24);
  assert.ok(analysis.firstBloodConversionBlue > 0.7);
  assert.ok(analysis.blueThriftyLosses >= 1, 'Should detect Round 5 Full Buy loss to Force');
  assert.equal(analysis.operatorProfile[0].angle, 'A-Main');
  assert.ok(analysis.operatorProfile[0].rounds >= 8, 'A-Main should be primary Operator sightline');
  assert.equal(analysis.siteStats.A.hits + analysis.siteStats.B.hits + analysis.siteStats.Mid.hits, 24);
});
