/**
 * StrataPulse — League of Legends Bo3/Bo5 Hard & Soft Fearless Draft Engine
 *
 * Manages tournament pick/ban sequence, Hard/Soft Fearless champion lockouts across Games 1-5,
 * role-depth pool depletion auditing, and multi-factor ban/pick recommendations.
 */

import { LOL_CHAMPION_CATALOG } from './datasets.mjs';

export const TOURNAMENT_DRAFT_ORDER = [
  // Ban Phase 1
  { step: 1,  phase: 'Ban 1',  type: 'ban',  side: 'blue' },
  { step: 2,  phase: 'Ban 1',  type: 'ban',  side: 'red' },
  { step: 3,  phase: 'Ban 1',  type: 'ban',  side: 'blue' },
  { step: 4,  phase: 'Ban 1',  type: 'ban',  side: 'red' },
  { step: 5,  phase: 'Ban 1',  type: 'ban',  side: 'blue' },
  { step: 6,  phase: 'Ban 1',  type: 'ban',  side: 'red' },
  // Pick Phase 1
  { step: 7,  phase: 'Pick 1', type: 'pick', side: 'blue' },
  { step: 8,  phase: 'Pick 1', type: 'pick', side: 'red' },
  { step: 9,  phase: 'Pick 1', type: 'pick', side: 'red' },
  { step: 10, phase: 'Pick 1', type: 'pick', side: 'blue' },
  { step: 11, phase: 'Pick 1', type: 'pick', side: 'blue' },
  { step: 12, phase: 'Pick 1', type: 'pick', side: 'red' },
  // Ban Phase 2
  { step: 13, phase: 'Ban 2',  type: 'ban',  side: 'red' },
  { step: 14, phase: 'Ban 2',  type: 'ban',  side: 'blue' },
  { step: 15, phase: 'Ban 2',  type: 'ban',  side: 'red' },
  { step: 16, phase: 'Ban 2',  type: 'ban',  side: 'blue' },
  // Pick Phase 2
  { step: 17, phase: 'Pick 2', type: 'pick', side: 'red' },
  { step: 18, phase: 'Pick 2', type: 'pick', side: 'blue' },
  { step: 19, phase: 'Pick 2', type: 'pick', side: 'blue' },
  { step: 20, phase: 'Pick 2', type: 'pick', side: 'red' }
];

const ROLES = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];

/**
 * Computes sets of locked champions from prior games based on Hard vs Soft Fearless rules.
 * - hard-fearless: Any champion picked by EITHER team in prior games is locked for both teams.
 * - soft-fearless: A team may not re-pick champions it previously picked itself.
 * - standard: No cross-game lockouts.
 */
export function computeFearlessLockouts(fearlessHistory = [], mode = 'hard-fearless') {
  const blueLocked = new Map(); // champion -> gameNumber
  const redLocked = new Map();

  for (const game of fearlessHistory) {
    const gNum = game.gameNumber;
    for (const p of game.bluePicks || []) {
      if (mode === 'hard-fearless') {
        blueLocked.set(p.champion, gNum);
        redLocked.set(p.champion, gNum);
      } else if (mode === 'soft-fearless') {
        blueLocked.set(p.champion, gNum);
      }
    }
    for (const p of game.redPicks || []) {
      if (mode === 'hard-fearless') {
        blueLocked.set(p.champion, gNum);
        redLocked.set(p.champion, gNum);
      } else if (mode === 'soft-fearless') {
        redLocked.set(p.champion, gNum);
      }
    }
  }

  return { mode, blueLocked, redLocked };
}

export function createDraftSession(series, options = {}) {
  const mode = options.mode || series.draftMode || 'hard-fearless';
  const history = series.fearlessHistory || [];
  const nextGameNumber = history.length + 1;
  const lockouts = computeFearlessLockouts(history, mode);

  return {
    seriesId: series.id,
    gameNumber: nextGameNumber,
    mode,
    blueTeam: series.blueTeam,
    redTeam: series.redTeam,
    fearlessHistory: history,
    blueLocked: lockouts.blueLocked,
    redLocked: lockouts.redLocked,
    blueBans: [],
    redBans: [],
    bluePicks: [],
    redPicks: [],
    actionLog: []
  };
}

export function getNextDraftSlot(session) {
  const idx = session.actionLog.length;
  return TOURNAMENT_DRAFT_ORDER[idx] || null;
}

export function isChampionAvailable(session, champion, side, actionType = 'pick') {
  if (!LOL_CHAMPION_CATALOG[champion]) {
    return { allowed: false, reason: `Unknown champion "${champion}"` };
  }
  const alreadyBanned = session.blueBans.includes(champion) || session.redBans.includes(champion);
  if (alreadyBanned) {
    return { allowed: false, reason: `${champion} is already banned in Game ${session.gameNumber}` };
  }
  const alreadyPicked =
    session.bluePicks.some((p) => p.champion === champion) ||
    session.redPicks.some((p) => p.champion === champion);
  if (alreadyPicked) {
    return { allowed: false, reason: `${champion} is already picked in Game ${session.gameNumber}` };
  }
  // In Hard Fearless, globally locked champions cannot be picked (or wasted as bans)
  const lockedMap = side === 'blue' ? session.blueLocked : session.redLocked;
  if (actionType === 'pick' && lockedMap.has(champion)) {
    return {
      allowed: false,
      reason: `${champion} is Fearless-locked from Game ${lockedMap.get(champion)} (${session.mode})`
    };
  }
  if (actionType === 'ban' && session.mode === 'hard-fearless' && session.blueLocked.has(champion)) {
    return {
      allowed: false,
      reason: `${champion} is already globally locked by Hard Fearless (Game ${session.blueLocked.get(champion)})`
    };
  }
  return { allowed: true, reason: null };
}

export function applyDraftAction(session, { champion, role = null, side = null, type = null }) {
  const slot = getNextDraftSlot(session);
  const resolvedSide = side || slot?.side;
  const resolvedType = type || slot?.type;

  if (!resolvedSide || !resolvedType) {
    throw new Error('Draft is already complete (20/20 actions recorded)');
  }
  if (slot && (resolvedSide !== slot.side || resolvedType !== slot.type)) {
    throw new Error(`Expected ${slot.side} ${slot.type} at step ${slot.step}, received ${resolvedSide} ${resolvedType}`);
  }

  const check = isChampionAvailable(session, champion, resolvedSide, resolvedType);
  if (!check.allowed) {
    throw new Error(check.reason);
  }

  const meta = LOL_CHAMPION_CATALOG[champion];
  const resolvedRole = role || inferRoleForSide(session, resolvedSide, meta.roles);

  if (resolvedType === 'ban') {
    if (resolvedSide === 'blue') session.blueBans.push(champion);
    else session.redBans.push(champion);
  } else {
    const pickEntry = { champion, role: resolvedRole, damage: meta.damage, tags: meta.tags };
    if (resolvedSide === 'blue') session.bluePicks.push(pickEntry);
    else session.redPicks.push(pickEntry);
  }

  session.actionLog.push({
    step: session.actionLog.length + 1,
    side: resolvedSide,
    type: resolvedType,
    champion,
    role: resolvedType === 'pick' ? resolvedRole : null
  });

  return session;
}

export function undoDraftAction(session) {
  const last = session.actionLog.pop();
  if (!last) return null;
  if (last.type === 'ban') {
    if (last.side === 'blue') session.blueBans.pop();
    else session.redBans.pop();
  } else {
    if (last.side === 'blue') session.bluePicks.pop();
    else session.redPicks.pop();
  }
  return last;
}

function inferRoleForSide(session, side, candidateRoles) {
  const picks = side === 'blue' ? session.bluePicks : session.redPicks;
  const taken = new Set(picks.map((p) => p.role));
  for (const r of candidateRoles) {
    if (!taken.has(r)) return r;
  }
  return ROLES.find((r) => !taken.has(r)) || candidateRoles[0] || 'Flex';
}

/**
 * Evaluates role-depth champion depletion across both rosters under current Fearless lockouts & bans.
 */
export function computeRoleDepthDepletion(session) {
  const unavailable = new Set([
    ...session.blueBans,
    ...session.redBans,
    ...session.bluePicks.map((p) => p.champion),
    ...session.redPicks.map((p) => p.champion)
  ]);

  const auditTeam = (team, lockedMap) =>
    (team.roster || []).map((player) => {
      const totalPool = player.pool || [];
      const locked = totalPool.filter((c) => lockedMap.has(c));
      const bannedOrPicked = totalPool.filter((c) => !lockedMap.has(c) && unavailable.has(c));
      const remaining = totalPool.filter((c) => !lockedMap.has(c) && !unavailable.has(c));
      const depletionPct = totalPool.length
        ? Number((((totalPool.length - remaining.length) / totalPool.length) * 100).toFixed(1))
        : 0;
      const riskLevel = remaining.length <= 1 ? 'CRITICAL' : remaining.length <= 2 ? 'PINCHED' : 'HEALTHY';

      return {
        player: player.name,
        role: player.role,
        totalComfort: totalPool.length,
        lockedCount: locked.length,
        lockedChampions: locked,
        bannedOrPickedCount: bannedOrPicked.length,
        remainingCount: remaining.length,
        remainingChampions: remaining,
        depletionPct,
        riskLevel
      };
    });

  const blue = auditTeam(session.blueTeam, session.blueLocked);
  const red = auditTeam(session.redTeam, session.redLocked);

  return {
    gameNumber: session.gameNumber,
    mode: session.mode,
    totalUniqueLocked: new Set([...session.blueLocked.keys(), ...session.redLocked.keys()]).size,
    blue,
    red,
    pinchAlerts: [
      ...blue.filter((r) => r.riskLevel !== 'HEALTHY').map((r) => ({ side: 'blue', team: session.blueTeam.tag, ...r })),
      ...red.filter((r) => r.riskLevel !== 'HEALTHY').map((r) => ({ side: 'red', team: session.redTeam.tag, ...r }))
    ]
  };
}

/**
 * Computes composition profile (AD/AP damage split + engage/peel/frontline/scaling balance).
 */
export function analyzeComposition(picks = []) {
  const damageCounts = { AD: 0, AP: 0, Mixed: 0 };
  const tagCounts = {};
  for (const p of picks) {
    const meta = LOL_CHAMPION_CATALOG[p.champion];
    if (!meta) continue;
    damageCounts[meta.damage] = (damageCounts[meta.damage] || 0) + 1;
    for (const t of meta.tags) {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    }
  }
  const hasEngage = (tagCounts.Engage || 0) + (tagCounts.Dive || 0) > 0;
  const hasFrontline = (tagCounts.Frontline || 0) > 0;
  const balancedDamage =
    picks.length < 3 ||
    ((damageCounts.AD + damageCounts.Mixed) >= 1 && (damageCounts.AP + damageCounts.Mixed) >= 1);

  return {
    pickCount: picks.length,
    damageCounts,
    tagCounts,
    hasEngage,
    hasFrontline,
    balancedDamage,
    warnings: [
      ...(picks.length >= 3 && !balancedDamage ? ['Single-damage profile risk (vulnerable to armor/MR stacking)'] : []),
      ...(picks.length >= 4 && !hasEngage ? ['Low primary engage; reliant on pick or counter-engage'] : []),
      ...(picks.length >= 4 && !hasFrontline ? ['No dedicated frontline tank for Baron/Dragon river setups'] : [])
    ]
  };
}

/**
 * Recommends top Target Bans and Optimal Picks for the active side given Fearless state,
 * opponent pool pinch opportunities, comp balance, and counter-matchups.
 */
export function recommendDraftActions(session, side = null) {
  const slot = getNextDraftSlot(session);
  const activeSide = side || slot?.side || 'blue';
  const oppSide = activeSide === 'blue' ? 'red' : 'blue';
  const myTeam = activeSide === 'blue' ? session.blueTeam : session.redTeam;
  const oppTeam = activeSide === 'blue' ? session.redTeam : session.blueTeam;
  const myPicks = activeSide === 'blue' ? session.bluePicks : session.redPicks;
  const oppPicks = activeSide === 'blue' ? session.redPicks : session.bluePicks;
  const depletion = computeRoleDepthDepletion(session);
  const oppAudit = oppSide === 'blue' ? depletion.blue : depletion.red;
  const myComp = analyzeComposition(myPicks);

  const filledMyRoles = new Set(myPicks.map((p) => p.role));
  const filledOppRoles = new Set(oppPicks.map((p) => p.role));

  // Target Bans: prioritize opponent comfort champions in unfilled roles with high scarcity
  const banCandidates = [];
  for (const oppPlayer of oppAudit) {
    if (filledOppRoles.has(oppPlayer.role)) continue;
    for (const champ of oppPlayer.remainingChampions) {
      const avail = isChampionAvailable(session, champ, activeSide, 'ban');
      if (!avail.allowed) continue;
      const meta = LOL_CHAMPION_CATALOG[champ];
      if (!meta) continue;
      const tierScore = meta.tier === 'S' ? 28 : meta.tier === 'A' ? 20 : 12;
      const pinchBonus = oppPlayer.remainingCount <= 2 ? 32 : oppPlayer.remainingCount === 3 ? 18 : 8;
      const counterThreat = myPicks.filter((mp) => meta.counters.includes(mp.champion)).length * 16;
      const score = tierScore + pinchBonus + counterThreat;
      const reasons = [];
      if (oppPlayer.remainingCount <= 2) reasons.push(`Pinches ${oppPlayer.player} (${oppPlayer.role}) to ${oppPlayer.remainingCount - 1} comfort picks`);
      else reasons.push(`Denies ${oppPlayer.player} ${meta.tier}-tier ${oppPlayer.role} comfort`);
      if (counterThreat > 0) reasons.push('Counters locked ally matchup');
      banCandidates.push({
        champion: champ,
        targetPlayer: oppPlayer.player,
        role: oppPlayer.role,
        score,
        rationale: reasons.join('; ')
      });
    }
  }
  // Meta Fallback Bans: when opponent comfort pool is depleted in deep Bo5 Fearless games
  if (banCandidates.length < 5) {
    for (const [champ, meta] of Object.entries(LOL_CHAMPION_CATALOG)) {
      if (banCandidates.some((b) => b.champion === champ)) continue;
      const avail = isChampionAvailable(session, champ, activeSide, 'ban');
      if (!avail.allowed) continue;
      const matchingRole = meta.roles.find((r) => !filledOppRoles.has(r));
      if (!matchingRole) continue;
      const tierScore = meta.tier === 'S' ? 22 : meta.tier === 'A' ? 15 : 9;
      const counterThreat = myPicks.filter((mp) => meta.counters.includes(mp.champion)).length * 16;
      banCandidates.push({
        champion: champ,
        targetPlayer: `${oppTeam.tag} ${matchingRole}`,
        role: matchingRole,
        score: tierScore + counterThreat,
        rationale: `Meta priority denial (${meta.tier}-tier ${matchingRole}${counterThreat > 0 ? '; counters ally comp' : ''})`
      });
    }
  }
  banCandidates.sort((a, b) => b.score - a.score);

  // Optimal Picks: comfort + open role + damage balance + frontline/engage + counter edge
  const pickCandidates = [];
  for (const player of myTeam.roster || []) {
    if (filledMyRoles.has(player.role)) continue;
    for (const champ of player.pool || []) {
      const avail = isChampionAvailable(session, champ, activeSide, 'pick');
      if (!avail.allowed) continue;
      const meta = LOL_CHAMPION_CATALOG[champ];
      if (!meta) continue;
      const tierScore = meta.tier === 'S' ? 30 : meta.tier === 'A' ? 22 : 14;
      const counterHits = oppPicks.filter((op) => meta.counters.includes(op.champion)).map((op) => op.champion);
      const counterScore = counterHits.length * 18;
      let compBonus = 0;
      const reasons = [`${player.name} comfort (${meta.tier}-tier)`];
      if (!myComp.hasEngage && (meta.tags.includes('Engage') || meta.tags.includes('Dive'))) {
        compBonus += 14;
        reasons.push('adds primary engage');
      }
      if (!myComp.hasFrontline && meta.tags.includes('Frontline')) {
        compBonus += 12;
        reasons.push('stabilizes frontline');
      }
      if (myComp.damageCounts.AP === 0 && (meta.damage === 'AP' || meta.damage === 'Mixed')) {
        compBonus += 10;
        reasons.push('balances AP threat');
      }
      if (counterHits.length > 0) {
        reasons.push(`counters ${counterHits.join(', ')}`);
      }
      pickCandidates.push({
        champion: champ,
        player: player.name,
        role: player.role,
        damage: meta.damage,
        score: tierScore + counterScore + compBonus,
        rationale: reasons.join('; ')
      });
    }
  }

  // Emergency Meta Fallback Picks: crucial in Bo5 Game 4/5 Hard Fearless when a player's comfort pool is exhausted
  for (const player of myTeam.roster || []) {
    if (filledMyRoles.has(player.role)) continue;
    const hasComfortPick = pickCandidates.some((p) => p.role === player.role);
    if (hasComfortPick && pickCandidates.length >= 5) continue;
    for (const [champ, meta] of Object.entries(LOL_CHAMPION_CATALOG)) {
      if (!meta.roles.includes(player.role)) continue;
      if (pickCandidates.some((p) => p.champion === champ)) continue;
      const avail = isChampionAvailable(session, champ, activeSide, 'pick');
      if (!avail.allowed) continue;
      const tierScore = meta.tier === 'S' ? 20 : meta.tier === 'A' ? 14 : 9;
      const counterHits = oppPicks.filter((op) => meta.counters.includes(op.champion)).map((op) => op.champion);
      pickCandidates.push({
        champion: champ,
        player: player.name,
        role: player.role,
        damage: meta.damage,
        score: tierScore + counterHits.length * 14,
        rationale: `Emergency meta fallback for ${player.name} (${meta.tier}-tier ${player.role}; comfort pool pinched)`
      });
    }
  }
  pickCandidates.sort((a, b) => b.score - a.score);

  return {
    side: activeSide,
    teamName: myTeam.name,
    nextActionType: slot?.type || 'complete',
    topBans: dedupeByChampion(banCandidates).slice(0, 5),
    topPicks: dedupeByChampion(pickCandidates).slice(0, 5),
    composition: myComp
  };
}

function dedupeByChampion(list) {
  const seen = new Set();
  return list.filter((item) => {
    if (seen.has(item.champion)) return false;
    seen.add(item.champion);
    return true;
  });
}
