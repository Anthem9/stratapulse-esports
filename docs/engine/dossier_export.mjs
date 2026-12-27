/**
 * StrataPulse — Versioned JSON & Coach-Ready Markdown Scouting Dossier Exporter
 */

export const DOSSIER_SCHEMA_VERSION = '1.0.0';

export function buildScoutingDossier(series, analysis, draftAudit, recommendations, drills) {
  return {
    schemaVersion: DOSSIER_SCHEMA_VERSION,
    generatedAtUtc: new Date().toISOString(),
    generator: 'StrataPulse Coaching Copilot (Cloud9 x JetBrains)',
    seriesMeta: {
      id: series.id,
      gridSeriesId: series.gridSeriesId || null,
      title: series.title,
      tournament: series.tournament,
      patch: series.patch,
      format: series.format,
      matchup: `${series.blueTeam.name} vs ${series.redTeam.name}`,
      blueTeam: series.blueTeam.name,
      redTeam: series.redTeam.name
    },
    telemetrySummary: series.title === 'lol'
      ? {
          durationMin: analysis.durationMin,
          finalBlueWinProb: analysis.finalBlueWinProb,
          peakBlueWinProb: analysis.peakBlueWinProb,
          minBlueWinProb: analysis.minBlueWinProb,
          volatilityIndex: analysis.volatilityIndex,
          peakGoldLeadBlue: analysis.peakGoldLeadBlue,
          worstGoldDeficitBlue: analysis.worstGoldDeficitBlue,
          peakUnspentGoldBlue: analysis.peakUnspentGoldBlue,
          objectiveControl: analysis.objectiveControl,
          inflectionCount: analysis.inflections.length,
          inflections: analysis.inflections
        }
      : {
          mapName: analysis.mapName,
          finalScore: analysis.finalScore,
          finalBlueWinProb: analysis.finalBlueWinProb,
          firstBloodConversionBlue: analysis.firstBloodConversionBlue,
          firstBloodConversionRed: analysis.firstBloodConversionRed,
          atkPostPlantWinRateBlue: analysis.atkPostPlantWinRateBlue,
          blueThriftyLosses: analysis.blueThriftyLosses,
          siteStats: analysis.siteStats,
          operatorProfile: analysis.operatorProfile,
          inflectionCount: analysis.inflections.length,
          inflections: analysis.inflections
        },
    fearlessDraftAudit: draftAudit
      ? {
          gameNumber: draftAudit.gameNumber,
          mode: draftAudit.mode,
          totalUniqueLocked: draftAudit.totalUniqueLocked,
          pinchAlerts: draftAudit.pinchAlerts,
          topTargetBans: recommendations?.topBans || [],
          topRecommendedPicks: recommendations?.topPicks || []
        }
      : null,
    coachingDrills: drills
  };
}

export function validateDossierSchema(dossier) {
  const errors = [];
  if (!dossier || typeof dossier !== 'object') return { valid: false, errors: ['Dossier must be an object'] };
  if (dossier.schemaVersion !== DOSSIER_SCHEMA_VERSION) errors.push(`Unexpected schemaVersion: ${dossier.schemaVersion}`);
  if (!dossier.seriesMeta?.id || !dossier.seriesMeta?.title) errors.push('Missing seriesMeta.id or seriesMeta.title');
  if (!dossier.telemetrySummary || typeof dossier.telemetrySummary.finalBlueWinProb !== 'number') {
    errors.push('Missing telemetrySummary.finalBlueWinProb');
  } else if (dossier.telemetrySummary.finalBlueWinProb < 0 || dossier.telemetrySummary.finalBlueWinProb > 1) {
    errors.push('finalBlueWinProb out of [0, 1] bounds');
  }
  if (!Array.isArray(dossier.coachingDrills) || dossier.coachingDrills.length === 0) {
    errors.push('coachingDrills must be a non-empty array');
  } else {
    for (const d of dossier.coachingDrills) {
      if (!d.id || !d.severity || !d.scrimDrill || !d.targetKpi) {
        errors.push(`Incomplete coaching drill entry: ${d?.id || 'unknown'}`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

export function renderMarkdownDossier(dossier) {
  const m = dossier.seriesMeta;
  const t = dossier.telemetrySummary;
  const lines = [
    `# StrataPulse Coaching Dossier: ${m.matchup}`,
    '',
    `- **Title**: ${m.title.toUpperCase()} | **Tournament**: ${m.tournament} | **Patch**: ${m.patch} | **Format**: ${m.format}`,
    `- **GRID Series ID**: \`${m.gridSeriesId || 'N/A'}\` | **Schema Version**: \`${dossier.schemaVersion}\``,
    '',
    '## 1. Macro & Win-Probability Telemetry Summary',
    ''
  ];

  if (m.title === 'lol') {
    lines.push(
      `| Metric | Value |`,
      `| :--- | :--- |`,
      `| Featured Game Duration | ${t.durationMin} min |`,
      `| Final ${m.blueTeam} Win Probability | ${(t.finalBlueWinProb * 100).toFixed(1)}% |`,
      `| Peak / Min Win Probability | ${(t.peakBlueWinProb * 100).toFixed(1)}% / ${(t.minBlueWinProb * 100).toFixed(1)}% |`,
      `| Peak Gold Lead / Worst Deficit | +${t.peakGoldLeadBlue.goldDiff.toLocaleString()}g (${t.peakGoldLeadBlue.minute}m) / ${t.worstGoldDeficitBlue.goldDiff.toLocaleString()}g (${t.worstGoldDeficitBlue.minute}m) |`,
      `| Peak Unspent Pocket Gold (${m.blueTeam}) | ${t.peakUnspentGoldBlue.amount.toLocaleString()}g at ${t.peakUnspentGoldBlue.minute}:00 |`,
      `| Objectives (Drakes / Grubs / Barons) | ${t.objectiveControl.blueDragons}-${t.objectiveControl.redDragons} / ${t.objectiveControl.blueVoidgrubs}-${t.objectiveControl.redVoidgrubs} / ${t.objectiveControl.blueBarons}-${t.objectiveControl.redBarons} |`,
      ''
    );
  } else {
    lines.push(
      `| Metric | Value |`,
      `| :--- | :--- |`,
      `| Map | ${t.mapName} |`,
      `| Final Score | ${m.blueTeam} ${t.finalScore.blue} - ${t.finalScore.red} ${m.redTeam} |`,
      `| First Blood Conversion (Blue / Red) | ${(t.firstBloodConversionBlue * 100).toFixed(1)}% / ${(t.firstBloodConversionRed * 100).toFixed(1)}% |`,
      `| Attack Post-Plant Win Rate (${m.blueTeam}) | ${(t.atkPostPlantWinRateBlue * 100).toFixed(1)}% |`,
      `| Full-Buy Losses to Eco/Force | ${t.blueThriftyLosses} |`,
      ''
    );
    if (t.operatorProfile?.length) {
      lines.push('### Operator / Sniper Tendency Profile', '', '| Angle | Rounds | Match Share | Op-Side WR | Op First Bloods |', '| :--- | ---: | ---: | ---: | ---: |');
      for (const o of t.operatorProfile) {
        lines.push(`| ${o.angle} | ${o.rounds} | ${o.sharePct}% | ${(o.opTeamWinRate * 100).toFixed(1)}% | ${o.firstBloods} |`);
      }
      lines.push('');
    }
  }

  lines.push('### Key Win-Probability Inflection Points', '');
  if (t.inflections.length === 0) {
    lines.push('- Smooth macro curve with no single-step swings above threshold.');
  } else {
    for (const inf of t.inflections) {
      const marker = inf.minute != null ? `Min ${inf.minute}:00` : `Round ${inf.round}`;
      lines.push(`- **${marker}** (${inf.deltaPct > 0 ? '+' : ''}${inf.deltaPct}% WP): ${inf.summary}`);
    }
  }
  lines.push('');

  if (dossier.fearlessDraftAudit) {
    const fd = dossier.fearlessDraftAudit;
    lines.push(
      `## 2. Fearless Draft Prep Sheet (Game ${fd.gameNumber} — ${fd.mode})`,
      '',
      `- **Locked Champions Entering Game ${fd.gameNumber}**: ${fd.totalUniqueLocked}`,
      ''
    );
    if (fd.pinchAlerts.length > 0) {
      lines.push('### Pool Pinch Alerts', '');
      for (const p of fd.pinchAlerts) {
        lines.push(`- **[${p.riskLevel}] ${p.team} ${p.player} (${p.role})**: ${p.remainingCount}/${p.totalComfort} comfort champions left (${p.remainingChampions.join(', ') || 'none'})`);
      }
      lines.push('');
    }
    if (fd.topTargetBans.length > 0) {
      lines.push('### Recommended Target Bans', '', '| Champion | Target | Role | Score | Rationale |', '| :--- | :--- | :--- | ---: | :--- |');
      for (const b of fd.topTargetBans) {
        lines.push(`| ${b.champion} | ${b.targetPlayer} | ${b.role} | ${b.score} | ${b.rationale} |`);
      }
      lines.push('');
    }
    if (fd.topRecommendedPicks.length > 0) {
      lines.push('### Recommended Priority Picks', '', '| Champion | Player | Role | Damage | Score | Rationale |', '| :--- | :--- | :--- | :--- | ---: | :--- |');
      for (const p of fd.topRecommendedPicks) {
        lines.push(`| ${p.champion} | ${p.player} | ${p.role} | ${p.damage} | ${p.score} | ${p.rationale} |`);
      }
      lines.push('');
    }
  }

  lines.push('## 3. Automated Scrim Drill Prescriptions', '');
  for (const d of dossier.coachingDrills) {
    lines.push(
      `### [${d.severity}] ${d.title} (\`${d.id}\`)`,
      `- **Category**: ${d.category}`,
      `- **Evidence**: ${d.evidence}`,
      `- **Root Cause**: ${d.rootCause}`,
      `- **Scrim Protocol**: ${d.scrimDrill}`,
      `- **Target KPI**: ${d.targetKpi}`,
      ''
    );
  }

  return lines.join('\n');
}
