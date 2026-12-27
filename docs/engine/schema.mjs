/**
 * StrataPulse — Telemetry Schema Validator & Official GRID Series State / Events JSONL Normalizer
 */

export function validateSeriesDataset(series) {
  const errors = [];
  const warnings = [];

  if (!series || typeof series !== 'object') {
    return { valid: false, errors: ['Series payload must be an object'], warnings, summary: null };
  }

  if (!series.id || typeof series.id !== 'string') errors.push('Missing string field: id');
  if (!['lol', 'valorant'].includes(series.title)) {
    errors.push(`Unsupported title "${series.title}"; expected "lol" or "valorant"`);
  }
  if (!series.blueTeam?.name || !series.redTeam?.name) {
    errors.push('Both blueTeam.name and redTeam.name are required');
  }

  if (series.title === 'lol') {
    if (!Array.isArray(series.timeline) || series.timeline.length < 2) {
      errors.push('LoL series requires timeline array with at least 2 frames');
    } else {
      let prevMin = -1;
      for (const frame of series.timeline) {
        if (typeof frame.minute !== 'number' || frame.minute < prevMin) {
          errors.push(`Non-monotonic minute value in timeline: ${frame.minute}`);
          break;
        }
        prevMin = frame.minute;
        if (typeof frame.blueGold !== 'number' || typeof frame.redGold !== 'number') {
          errors.push(`Missing numeric blueGold/redGold at minute ${frame.minute}`);
          break;
        }
      }
    }
    if (!Array.isArray(series.fearlessHistory)) {
      warnings.push('No fearlessHistory array provided; Fearless Draft starts at Game 1');
    }
  }

  if (series.title === 'valorant') {
    if (!Array.isArray(series.rounds) || series.rounds.length < 1) {
      errors.push('VALORANT series requires non-empty rounds array');
    } else {
      for (const r of series.rounds) {
        if (typeof r.round !== 'number' || !['blue', 'red'].includes(r.winner)) {
          errors.push(`Invalid round record at round ${r.round}`);
          break;
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: errors.length === 0 ? {
      id: series.id,
      title: series.title,
      matchup: `${series.blueTeam.name} vs ${series.redTeam.name}`,
      framesOrRounds: series.title === 'lol' ? series.timeline.length : series.rounds.length
    } : null
  };
}

/**
 * Normalizes an official GRID Series State GraphQL response into StrataPulse's canonical schema.
 * Supports both raw `{ data: { seriesState: ... } }` and unwrapped `{ seriesState: ... }`.
 */
export function normalizeGridSeriesState(payload) {
  const state = payload?.data?.seriesState || payload?.seriesState || payload;
  if (!state || !Array.isArray(state.games) || state.games.length === 0) {
    throw new Error('Invalid GRID Series State payload: expected games[] array');
  }

  const rawTitle = String(state.title?.nameShortened || state.title?.name || 'lol').toLowerCase();
  const isValorant = rawTitle.includes('val');
  const firstGame = state.games[0];
  const blueRaw = firstGame.teams?.[0] || { id: 'blue', name: 'Blue Team', players: [] };
  const redRaw = firstGame.teams?.[1] || { id: 'red', name: 'Red Team', players: [] };

  if (isValorant) {
    const segments = firstGame.segments || [];
    const rounds = segments.map((seg, idx) => {
      const b = seg.teams?.[0] || {};
      const r = seg.teams?.[1] || {};
      const winner = b.won ? 'blue' : 'red';
      const blueLoadout = Number(b.loadoutValue ?? 20000);
      const redLoadout = Number(r.loadoutValue ?? 20000);
      return {
        round: Number(seg.sequenceNumber ?? idx + 1),
        blueSide: idx < 12 ? (b.side === 'attacker' ? 'ATK' : 'DEF') : (b.side === 'defender' ? 'DEF' : 'ATK'),
        winner,
        blueLoadout,
        redLoadout,
        buyTypeBlue: classifyValorantBuy(blueLoadout, idx + 1),
        buyTypeRed: classifyValorantBuy(redLoadout, idx + 1),
        firstBloodTeam: seg.firstBloodTeam || winner,
        firstBloodPlayer: seg.firstBloodPlayer || b.players?.[0]?.name || 'Unknown',
        weapon: seg.firstBloodWeapon || 'Vandal',
        site: seg.bombSite || (idx % 2 === 0 ? 'A' : 'B'),
        plant: Boolean(seg.bombPlanted ?? true),
        postPlantWin: Boolean(seg.postPlantWin ?? (winner === 'blue')),
        opAngle: seg.opAngle || null,
        x: Number(seg.x ?? (idx % 2 === 0 ? 255 : 745)),
        y: Number(seg.y ?? 320),
        utility: Array.isArray(seg.utility) ? seg.utility : []
      };
    });

    return {
      id: `grid-val-${state.id || 'imported'}`,
      gridSeriesId: String(state.id || 'imported'),
      title: 'valorant',
      tournament: state.tournament?.name || 'GRID Series State Import',
      patch: state.patch || 'GRID Live',
      format: state.format || `Bo${state.games.length}`,
      mapName: firstGame.map?.name || 'Ascent',
      dateUtc: state.startedAt || new Date().toISOString(),
      label: `${blueRaw.name} vs ${redRaw.name} — GRID Import (${firstGame.map?.name || 'Map'})`,
      blueTeam: {
        id: String(blueRaw.id || 'blue'),
        name: blueRaw.name || 'Blue',
        tag: (blueRaw.name || 'BLU').slice(0, 3).toUpperCase(),
        score: rounds.filter((r) => r.winner === 'blue').length,
        roster: (blueRaw.players || []).map((p) => ({
          name: p.name,
          role: p.role || 'Flex',
          agent: p.character?.name || 'Jett'
        }))
      },
      redTeam: {
        id: String(redRaw.id || 'red'),
        name: redRaw.name || 'Red',
        tag: (redRaw.name || 'RED').slice(0, 3).toUpperCase(),
        score: rounds.filter((r) => r.winner === 'red').length,
        roster: (redRaw.players || []).map((p) => ({
          name: p.name,
          role: p.role || 'Flex',
          agent: p.character?.name || 'Jett'
        }))
      },
      rounds
    };
  }

  // League of Legends normalization
  const roles = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];
  const fearlessHistory = state.games.map((g, gi) => {
    const bt = g.teams?.[0] || { players: [] };
    const rt = g.teams?.[1] || { players: [] };
    return {
      gameNumber: Number(g.sequenceNumber ?? gi + 1),
      winner: bt.won ? 'blue' : 'red',
      durationMin: Math.max(15, Math.round(Number(g.clock?.currentSeconds ?? 1800) / 60)),
      bluePicks: (bt.players || []).slice(0, 5).map((p, i) => ({
        role: roles[i] || 'Flex',
        champion: p.character?.name || 'Azir'
      })),
      redPicks: (rt.players || []).slice(0, 5).map((p, i) => ({
        role: roles[i] || 'Flex',
        champion: p.character?.name || 'Orianna'
      }))
    };
  });

  const latestGame = state.games[state.games.length - 1];
  const bt = latestGame.teams?.[0] || { players: [], netWorth: 55000, kills: 12, towersDestroyed: 6 };
  const rt = latestGame.teams?.[1] || { players: [], netWorth: 50000, kills: 9, towersDestroyed: 4 };
  const durationMin = Math.max(10, Math.round(Number(latestGame.clock?.currentSeconds ?? 1800) / 60));

  // Synthesize smooth interpolated timeline if GRID snapshot only includes current state,
  // or consume provided timelineSnapshots[] directly if present.
  let timeline;
  if (Array.isArray(latestGame.timelineSnapshots) && latestGame.timelineSnapshots.length >= 2) {
    timeline = latestGame.timelineSnapshots;
  } else {
    const steps = 6;
    timeline = [];
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const minute = Math.round(durationMin * ratio);
      const bGold = Math.round(2500 + (Number(bt.netWorth ?? 55000) - 2500) * ratio);
      const rGold = Math.round(2500 + (Number(rt.netWorth ?? 50000) - 2500) * ratio);
      timeline.push({
        minute,
        blueGold: bGold,
        redGold: rGold,
        blueXp: Math.round(bGold * 1.18),
        redXp: Math.round(rGold * 1.18),
        blueKills: Math.round(Number(bt.kills ?? 12) * ratio),
        redKills: Math.round(Number(rt.kills ?? 9) * ratio),
        blueTowers: Math.round(Number(bt.towersDestroyed ?? 6) * ratio),
        redTowers: Math.round(Number(rt.towersDestroyed ?? 4) * ratio),
        blueDragons: Math.round(Number(bt.dragons ?? 3) * ratio),
        redDragons: Math.round(Number(rt.dragons ?? 2) * ratio),
        blueVoidgrubs: i >= 2 ? Number(bt.voidgrubs ?? 3) : 0,
        redVoidgrubs: i >= 2 ? Number(rt.voidgrubs ?? 3) : 0,
        blueBarons: i === steps ? Number(bt.barons ?? 1) : 0,
        redBarons: i === steps ? Number(rt.barons ?? 0) : 0,
        blueVision: Math.round(Number(bt.visionScore ?? 210) * ratio),
        redVision: Math.round(Number(rt.visionScore ?? 190) * ratio),
        blueUnspentGold: Math.round(1200 * ratio),
        redUnspentGold: Math.round(1350 * ratio),
        blueBaronActive: i === steps && Number(bt.barons ?? 0) > 0,
        redBaronActive: i === steps && Number(rt.barons ?? 0) > 0,
        blueElderActive: false,
        redElderActive: false,
        atakhanOwner: i >= 4 ? (bGold >= rGold ? 'blue' : 'red') : null,
        blueSoul: Number(bt.dragons ?? 0) >= 4 && i === steps,
        redSoul: Number(rt.dragons ?? 0) >= 4 && i === steps,
        event: i === steps ? {
          type: 'GRID_SNAPSHOT',
          team: bGold >= rGold ? 'blue' : 'red',
          x: 500,
          y: 500,
          label: `GRID Series State snapshot at ${minute}:00`
        } : null
      });
    }
  }

  const playerStats = [
    ...(bt.players || []).slice(0, 5).map((p, i) => ({
      name: p.name,
      team: 'blue',
      role: roles[i] || 'Flex',
      champion: p.character?.name || 'Azir',
      kills: Number(p.kills ?? 0),
      deaths: Number(p.deaths ?? 0),
      assists: Number(p.killAssistsGiven ?? p.assists ?? 0),
      cs: Number(p.unitKills ?? p.cs ?? 200),
      gold: Number(p.netWorth ?? 11000),
      dmgShare: Number(p.damageShare ?? 0.2),
      vision: Number(p.visionScore ?? 40),
      gd15: Number(p.gd15 ?? 0)
    })),
    ...(rt.players || []).slice(0, 5).map((p, i) => ({
      name: p.name,
      team: 'red',
      role: roles[i] || 'Flex',
      champion: p.character?.name || 'Orianna',
      kills: Number(p.kills ?? 0),
      deaths: Number(p.deaths ?? 0),
      assists: Number(p.killAssistsGiven ?? p.assists ?? 0),
      cs: Number(p.unitKills ?? p.cs ?? 195),
      gold: Number(p.netWorth ?? 10500),
      dmgShare: Number(p.damageShare ?? 0.2),
      vision: Number(p.visionScore ?? 38),
      gd15: Number(p.gd15 ?? 0)
    }))
  ];

  return {
    id: `grid-lol-${state.id || 'imported'}`,
    gridSeriesId: String(state.id || 'imported'),
    title: 'lol',
    tournament: state.tournament?.name || 'GRID Series State Import',
    patch: state.patch || 'GRID Live',
    format: state.format || `Bo${Math.max(1, state.games.length)}`,
    draftMode: 'hard-fearless',
    dateUtc: state.startedAt || new Date().toISOString(),
    label: `${blueRaw.name} vs ${redRaw.name} — GRID Import`,
    blueTeam: {
      id: String(blueRaw.id || 'blue'),
      name: blueRaw.name || 'Blue Team',
      tag: (blueRaw.name || 'BLU').slice(0, 3).toUpperCase(),
      score: state.games.filter((g) => g.teams?.[0]?.won).length,
      roster: (blueRaw.players || []).slice(0, 5).map((p, i) => ({
        name: p.name,
        role: roles[i] || 'Flex',
        pool: [p.character?.name || 'Azir']
      }))
    },
    redTeam: {
      id: String(redRaw.id || 'red'),
      name: redRaw.name || 'Red Team',
      tag: (redRaw.name || 'RED').slice(0, 3).toUpperCase(),
      score: state.games.filter((g) => g.teams?.[1]?.won).length,
      roster: (redRaw.players || []).slice(0, 5).map((p, i) => ({
        name: p.name,
        role: roles[i] || 'Flex',
        pool: [p.character?.name || 'Orianna']
      }))
    },
    fearlessHistory,
    featuredGameNumber: state.games.length,
    timeline,
    spatialTelemetry: {
      mapWidth: 1000,
      mapHeight: 1000,
      wards: [],
      playerStats
    }
  };
}

/**
 * Parses official GRID File Download Events JSONL lines into structured event summaries.
 */
export function parseGridEventsJsonl(jsonlText) {
  if (typeof jsonlText !== 'string' || !jsonlText.trim()) {
    return { totalLines: 0, parsedEvents: [], countsByType: {}, errors: [] };
  }
  const lines = jsonlText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const parsedEvents = [];
  const countsByType = {};
  const errors = [];

  lines.forEach((line, idx) => {
    try {
      const obj = JSON.parse(line);
      const batch = Array.isArray(obj.events) ? obj.events : [obj];
      for (const ev of batch) {
        const type = ev.type || 'unknown';
        countsByType[type] = (countsByType[type] || 0) + 1;
        parsedEvents.push({
          sequenceNumber: obj.sequenceNumber ?? idx + 1,
          occurredAt: obj.occurredAt || ev.occurredAt || null,
          type,
          actor: ev.actor?.state?.name || ev.actor?.id || null,
          target: ev.target?.state?.name || ev.target?.id || null,
          position: ev.actor?.state?.position || ev.position || null
        });
      }
    } catch (err) {
      errors.push(`Line ${idx + 1}: ${err.message}`);
    }
  });

  return {
    totalLines: lines.length,
    parsedEvents,
    countsByType,
    errors
  };
}

function classifyValorantBuy(loadout, roundNumber) {
  if (roundNumber === 1 || roundNumber === 13) return 'Pistol';
  if (loadout >= 19000) return 'Full Buy';
  if (loadout >= 12000) return 'Half-Buy';
  if (loadout >= 8500) return 'Force';
  return 'Eco';
}
