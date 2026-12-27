import test from 'node:test';
import assert from 'node:assert/strict';

import { getSeriesById } from '../src/engine/datasets.mjs';
import {
  computeFearlessLockouts,
  createDraftSession,
  getNextDraftSlot,
  isChampionAvailable,
  applyDraftAction,
  undoDraftAction,
  computeRoleDepthDepletion,
  analyzeComposition,
  recommendDraftActions
} from '../src/engine/fearless_draft.mjs';

test('Hard vs Soft vs Standard Fearless lockouts compute exact locked champion counts', () => {
  const series = getSeriesById('c9-tl-lta-bo5-fearless');

  const hard = computeFearlessLockouts(series.fearlessHistory, 'hard-fearless');
  assert.equal(hard.blueLocked.size, 30);
  assert.equal(hard.redLocked.size, 30);
  assert.equal(hard.blueLocked.get('Rumble'), 1);
  assert.equal(hard.blueLocked.get('Ornn'), 3);

  const soft = computeFearlessLockouts(series.fearlessHistory, 'soft-fearless');
  assert.equal(soft.blueLocked.size, 15);
  assert.equal(soft.redLocked.size, 15);
  assert.equal(soft.blueLocked.has('Ornn'), false);
  assert.equal(soft.redLocked.has('Ornn'), true);

  const std = computeFearlessLockouts(series.fearlessHistory, 'standard');
  assert.equal(std.blueLocked.size, 0);
  assert.equal(std.redLocked.size, 0);
});

test('Fearless Draft enforces lockout legality, 20-step tournament order, and clean undo', () => {
  const series = getSeriesById('c9-tl-lta-bo5-fearless');
  const session = createDraftSession(series, { mode: 'hard-fearless' });
  assert.equal(session.gameNumber, 4);

  // Locked Game 1 champion cannot be banned or picked in Hard Fearless
  const lockCheck = isChampionAvailable(session, 'Rumble', 'blue', 'ban');
  assert.equal(lockCheck.allowed, false);
  assert.match(lockCheck.reason, /Hard Fearless/);
  assert.throws(() => applyDraftAction(session, { champion: 'Rumble' }), /Hard Fearless/);

  // Complete full 20-step draft using live recommendations
  for (let step = 1; step <= 20; step++) {
    const slot = getNextDraftSlot(session);
    assert.equal(slot.step, step);
    const recs = recommendDraftActions(session, slot.side);
    const chosen = slot.type === 'ban' ? recs.topBans[0] : recs.topPicks[0];
    assert.ok(chosen, `Expected valid recommendation at step ${step}`);
    applyDraftAction(session, { champion: chosen.champion, role: chosen.role || null });
  }

  assert.equal(session.actionLog.length, 20);
  assert.equal(session.blueBans.length, 5);
  assert.equal(session.redBans.length, 5);
  assert.equal(session.bluePicks.length, 5);
  assert.equal(session.redPicks.length, 5);
  assert.equal(getNextDraftSlot(session), null);

  // Undo restores step 20 cleanly
  const undone = undoDraftAction(session);
  assert.equal(undone.step, 20);
  assert.equal(session.redPicks.length, 4);
  assert.equal(getNextDraftSlot(session).step, 20);
});

test('Role-depth depletion flags Team Liquid Game 4 Jungle choke point and recommends pinch bans', () => {
  const series = getSeriesById('c9-tl-lta-bo5-fearless');
  const session = createDraftSession(series, { mode: 'hard-fearless' });
  const depletion = computeRoleDepthDepletion(session);

  assert.equal(depletion.totalUniqueLocked, 30);
  const umti = depletion.red.find((p) => p.player === 'UmTi');
  assert.ok(umti);
  assert.equal(umti.remainingCount, 0, 'All 5 of UmTi comfort junglers (Sejuani, Maokai, Skarner, Vi, XinZhao) were picked in G1-G3');
  assert.equal(umti.riskLevel, 'CRITICAL');

  const impact = depletion.red.find((p) => p.player === 'Impact');
  assert.equal(impact.remainingCount, 1);
  assert.equal(impact.riskLevel, 'CRITICAL');

  const recs = recommendDraftActions(session, 'blue');
  assert.ok(recs.topBans.length >= 3);
  assert.ok(recs.topPicks.length >= 3);
  // Every recommendation must pass availability check
  for (const b of recs.topBans) {
    assert.equal(isChampionAvailable(session, b.champion, 'blue', 'ban').allowed, true);
  }
  for (const p of recs.topPicks) {
    assert.equal(isChampionAvailable(session, p.champion, 'blue', 'pick').allowed, true);
  }
});

test('Soft Fearless permits opponent prior-game picks while blocking own prior-game picks', () => {
  const series = getSeriesById('c9-tl-lta-bo5-fearless');
  const session = createDraftSession(series, { mode: 'soft-fearless' });
  // Ornn was picked by Red in Game 3, so Blue CAN pick Ornn in Soft Fearless, Red CANNOT
  assert.equal(isChampionAvailable(session, 'Ornn', 'blue', 'pick').allowed, true);
  assert.equal(isChampionAvailable(session, 'Ornn', 'red', 'pick').allowed, false);
  // Rumble was picked by Blue in Game 1, so Blue CANNOT pick Rumble, Red CAN
  assert.equal(isChampionAvailable(session, 'Rumble', 'blue', 'pick').allowed, false);
  assert.equal(isChampionAvailable(session, 'Rumble', 'red', 'pick').allowed, true);
});

test('analyzeComposition flags single-damage AD-heavy compositions and missing frontline', () => {
  const comp = analyzeComposition([
    { champion: 'Jayce', role: 'Top' },
    { champion: 'Viego', role: 'Jungle' },
    { champion: 'Ezreal', role: 'Bot' },
    { champion: 'Jhin', role: 'Support' }
  ]);
  assert.equal(comp.balancedDamage, false);
  assert.equal(comp.hasFrontline, false);
  assert.ok(comp.warnings.some((w) => /Single-damage/.test(w)));
  assert.ok(comp.warnings.some((w) => /frontline/.test(w)));
});
