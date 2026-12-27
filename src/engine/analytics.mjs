/**
 * StrataPulse — Win-Probability, Macro Economy, Inflection Point & VALORANT Tactical Analytics
 */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function sigmoid(z) {
  return 1 / (1 + Math.exp(-z));
}

/**
 * Calibrated League of Legends macro win-probability model.
 * Combines time-scaled effective gold differential, XP differential, structure control,
 * epic objectives (Voidgrubs, Dragons, Soul, Atakhan, Baron, Elder), and vision differential.
 */
export function computeLolWinProbability(frame) {
  const minute = Math.max(0, Number(frame.minute ?? 0));
  const rawGoldDiff = Number(frame.blueGold ?? 0) - Number(frame.redGold ?? 0);
  const unspentDiff = Number(frame.blueUnspentGold ?? 0) - Number(frame.redUnspentGold ?? 0);
  // Pocket gold provides only 35% of combat value until recalled and spent
  const effectiveGoldDiff = rawGoldDiff - 0.65 * unspentDiff;
  const goldScale = 2300 + 185 * minute;
  const goldLogit = 0.88 * (effectiveGoldDiff / goldScale);

  const xpDiff = Number(frame.blueXp ?? 0) - Number(frame.redXp ?? 0);
  const xpScale = 3200 + 240 * minute;
  const xpLogit = 0.34 * (xpDiff / xpScale);

  const towerDiff = Number(frame.blueTowers ?? 0) - Number(frame.redTowers ?? 0);
  const mapLogit = 0.17 * towerDiff;

  const dragonDiff = Number(frame.blueDragons ?? 0) - Number(frame.redDragons ?? 0);
  const grubDiff = Number(frame.blueVoidgrubs ?? 0) - Number(frame.redVoidgrubs ?? 0);
  const soulLogit = (frame.blueSoul ? 0.92 : 0) - (frame.redSoul ? 0.92 : 0);
  const atakhanLogit = frame.atakhanOwner === 'blue' ? 0.26 : frame.atakhanOwner === 'red' ? -0.26 : 0;
  const objectiveLogit = 0.21 * dragonDiff + 0.06 * grubDiff + soulLogit + atakhanLogit;

  const baronLogit = (frame.blueBaronActive ? 0.74 : 0) - (frame.redBaronActive ? 0.74 : 0);
  const elderLogit = (frame.blueElderActive ? 1.15 : 0) - (frame.redElderActive ? 1.15 : 0);
  const buffLogit = baronLogit + elderLogit;

  const visionDiff = Number(frame.blueVision ?? 0) - Number(frame.redVision ?? 0);
  const visionLogit = 0.14 * (visionDiff / (22 + 2.2 * minute));

  const totalLogit = goldLogit + xpLogit + mapLogit + objectiveLogit + buffLogit + visionLogit;
  const blueWinProb = clamp(sigmoid(totalLogit), 0.02, 0.98);

  return {
    minute,
    blueWinProb: Number(blueWinProb.toFixed(4)),
    redWinProb: Number((1 - blueWinProb).toFixed(4)),
    rawGoldDiff,
    effectiveGoldDiff: Math.round(effectiveGoldDiff),
    unspentGoldBlue: Number(frame.blueUnspentGold ?? 0),
    unspentGoldRed: Number(frame.redUnspentGold ?? 0),
    visionDiff,
    drivers: {
      gold: Number(goldLogit.toFixed(3)),
      xp: Number(xpLogit.toFixed(3)),
      structures: Number(mapLogit.toFixed(3)),
      objectives: Number(objectiveLogit.toFixed(3)),
      buffs: Number(buffLogit.toFixed(3)),
      vision: Number(visionLogit.toFixed(3))
    }
  };
}

/**
 * Runs complete League of Legends series macro telemetry analysis:
 * win-prob curve, inflection point detection, unspent gold leaks, vision deficit windows, and KPI summary.
 */
export function analyzeLolSeries(series) {
  const timeline = series.timeline || [];
  const curve = timeline.map((frame) => ({
    ...frame,
    ...computeLolWinProbability(frame)
  }));

  const inflections = [];
  for (let i = 1; i < curve.length; i++) {
    const prev = curve[i - 1];
    const curr = curve[i];
    const deltaWp = Number((curr.blueWinProb - prev.blueWinProb).toFixed(4));
    if (Math.abs(deltaWp) >= 0.075) {
      const driverEntries = Object.entries(curr.drivers).map(([k, v]) => [
        k,
        Number((v - (prev.drivers[k] || 0)).toFixed(3))
      ]);
      driverEntries.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
      const primaryDriver = driverEntries[0]?.[0] || 'gold';
      inflections.push({
        minute: curr.minute,
        fromMinute: prev.minute,
        deltaWp,
        deltaPct: Number((deltaWp * 100).toFixed(1)),
        blueWinProb: curr.blueWinProb,
        favoredSide: deltaWp >= 0 ? 'blue' : 'red',
        primaryDriver,
        eventType: curr.event?.type || 'MACRO_SWING',
        summary: curr.event?.label || `${deltaWp > 0 ? series.blueTeam.tag : series.redTeam.tag} +${Math.abs(deltaWp * 100).toFixed(1)}% WP swing driven by ${primaryDriver}`
      });
    }
  }

  // Economy & discipline diagnostics
  const peakUnspentBlue = curve.reduce((best, f) => (f.blueUnspentGold > best.blueUnspentGold ? f : best), curve[0]);
  const peakGoldLeadBlue = curve.reduce((best, f) => (f.rawGoldDiff > best.rawGoldDiff ? f : best), curve[0]);
  const worstGoldDeficitBlue = curve.reduce((best, f) => (f.rawGoldDiff < best.rawGoldDiff ? f : best), curve[0]);

  const visionDeficitWindows = curve
    .filter((f) => f.minute >= 18 && f.visionDiff <= -15)
    .map((f) => ({ minute: f.minute, visionDiff: f.visionDiff, event: f.event?.label || null }));

  const totalAbsSwing = curve.slice(1).reduce((acc, f, idx) => acc + Math.abs(f.blueWinProb - curve[idx].blueWinProb), 0);
  const last = curve[curve.length - 1];

  const objectiveControl = {
    blueDragons: last?.blueDragons ?? 0,
    redDragons: last?.redDragons ?? 0,
    blueVoidgrubs: last?.blueVoidgrubs ?? 0,
    redVoidgrubs: last?.redVoidgrubs ?? 0,
    blueBarons: last?.blueBarons ?? 0,
    redBarons: last?.redBarons ?? 0,
    atakhanOwner: last?.atakhanOwner ?? null,
    soulWinner: last?.blueSoul ? 'blue' : last?.redSoul ? 'red' : null
  };

  return {
    title: 'lol',
    seriesId: series.id,
    matchup: `${series.blueTeam.name} vs ${series.redTeam.name}`,
    durationMin: last?.minute ?? 0,
    finalBlueWinProb: last?.blueWinProb ?? 0.5,
    peakBlueWinProb: Number(Math.max(...curve.map((c) => c.blueWinProb)).toFixed(4)),
    minBlueWinProb: Number(Math.min(...curve.map((c) => c.blueWinProb)).toFixed(4)),
    volatilityIndex: Number(totalAbsSwing.toFixed(3)),
    peakGoldLeadBlue: { minute: peakGoldLeadBlue?.minute ?? 0, goldDiff: peakGoldLeadBlue?.rawGoldDiff ?? 0 },
    worstGoldDeficitBlue: { minute: worstGoldDeficitBlue?.minute ?? 0, goldDiff: worstGoldDeficitBlue?.rawGoldDiff ?? 0 },
    peakUnspentGoldBlue: { minute: peakUnspentBlue?.minute ?? 0, amount: peakUnspentBlue?.blueUnspentGold ?? 0 },
    visionDeficitWindows,
    objectiveControl,
    inflections,
    curve
  };
}

/**
 * Runs complete VALORANT tactical, economy, first-blood, site-hit & Operator tendency analysis.
 */
export function analyzeValorantSeries(series) {
  const rounds = series.rounds || [];
  let blueScore = 0;
  let redScore = 0;
  let blueFb = 0;
  let blueFbWins = 0;
  let redFb = 0;
  let redFbWins = 0;
  let bluePostPlants = 0;
  let bluePostPlantWins = 0;
  let blueThriftyLosses = 0;

  const siteStats = {
    A: { hits: 0, blueWins: 0, redWins: 0 },
    B: { hits: 0, blueWins: 0, redWins: 0 },
    Mid: { hits: 0, blueWins: 0, redWins: 0 }
  };

  const opAngleMap = new Map();
  const curve = [];

  for (const r of rounds) {
    if (r.winner === 'blue') blueScore++;
    else redScore++;

    if (r.firstBloodTeam === 'blue') {
      blueFb++;
      if (r.winner === 'blue') blueFbWins++;
    } else {
      redFb++;
      if (r.winner === 'red') redFbWins++;
    }

    if (r.plant && r.blueSide === 'ATK') {
      bluePostPlants++;
      if (r.winner === 'blue') bluePostPlantWins++;
    }

    if (r.buyTypeBlue === 'Full Buy' && (r.buyTypeRed === 'Eco' || r.buyTypeRed === 'Force') && r.winner === 'red') {
      blueThriftyLosses++;
    }

    const siteKey = siteStats[r.site] ? r.site : 'Mid';
    siteStats[siteKey].hits++;
    if (r.winner === 'blue') siteStats[siteKey].blueWins++;
    else siteStats[siteKey].redWins++;

    if (r.opAngle) {
      const entry = opAngleMap.get(r.opAngle) || { angle: r.opAngle, rounds: 0, opSideWins: 0, firstBloods: 0, defendingSide: [] };
      entry.rounds++;
      const opTeam = r.blueSide === 'DEF' ? 'blue' : 'red';
      if (r.winner === opTeam) entry.opSideWins++;
      if (r.weapon === 'Operator') entry.firstBloods++;
      entry.defendingSide.push(opTeam);
      opAngleMap.set(r.opAngle, entry);
    }

    // Calibrated VALORANT win probability based on score differential, round economy, and Ascent CT bias
    const scoreDiff = blueScore - redScore;
    const roundsLeft = Math.max(1, 24 - r.round);
    const econDiff = (Number(r.blueLoadout ?? 0) - Number(r.redLoadout ?? 0)) / 18000;
    const sideBias = r.blueSide === 'DEF' ? 0.12 : -0.12;
    const z = scoreDiff * (0.42 + 0.55 / Math.sqrt(roundsLeft)) + 0.25 * econDiff + sideBias;
    const blueWinProb = clamp(sigmoid(z), 0.02, 0.98);

    curve.push({
      ...r,
      blueScore,
      redScore,
      loadoutDiff: Number(r.blueLoadout ?? 0) - Number(r.redLoadout ?? 0),
      blueWinProb: Number(blueWinProb.toFixed(4)),
      redWinProb: Number((1 - blueWinProb).toFixed(4))
    });
  }

  const inflections = [];
  for (let i = 1; i < curve.length; i++) {
    const deltaWp = Number((curve[i].blueWinProb - curve[i - 1].blueWinProb).toFixed(4));
    if (Math.abs(deltaWp) >= 0.11) {
      inflections.push({
        round: curve[i].round,
        deltaWp,
        deltaPct: Number((deltaWp * 100).toFixed(1)),
        favoredSide: deltaWp >= 0 ? 'blue' : 'red',
        site: curve[i].site,
        summary: `Round ${curve[i].round} (${curve[i].buyTypeBlue} vs ${curve[i].buyTypeRed}): ${curve[i].winner === 'blue' ? series.blueTeam.tag : series.redTeam.tag} wins ${curve[i].site} (${deltaWp > 0 ? '+' : ''}${(deltaWp * 100).toFixed(1)}% WP)`
      });
    }
  }

  const operatorProfile = [...opAngleMap.values()]
    .map((o) => ({
      angle: o.angle,
      rounds: o.rounds,
      sharePct: Number(((o.rounds / Math.max(1, rounds.length)) * 100).toFixed(1)),
      opTeamWinRate: Number((o.opSideWins / Math.max(1, o.rounds)).toFixed(3)),
      firstBloods: o.firstBloods
    }))
    .sort((a, b) => b.rounds - a.rounds);

  return {
    title: 'valorant',
    seriesId: series.id,
    mapName: series.mapName || 'Ascent',
    matchup: `${series.blueTeam.name} vs ${series.redTeam.name}`,
    finalScore: { blue: blueScore, red: redScore },
    finalBlueWinProb: curve[curve.length - 1]?.blueWinProb ?? 0.5,
    firstBloodConversionBlue: blueFb ? Number((blueFbWins / blueFb).toFixed(3)) : 0,
    firstBloodConversionRed: redFb ? Number((redFbWins / redFb).toFixed(3)) : 0,
    atkPostPlantWinRateBlue: bluePostPlants ? Number((bluePostPlantWins / bluePostPlants).toFixed(3)) : 0,
    blueThriftyLosses,
    siteStats,
    operatorProfile,
    inflections,
    curve
  };
}

export function analyzeSeries(series) {
  if (series.title === 'valorant') return analyzeValorantSeries(series);
  return analyzeLolSeries(series);
}
