/**
 * StrataPulse — Automated Telemetry-to-Scrim Coaching Drill Generator
 *
 * Translates quantitative League of Legends & VALORANT telemetry leaks into
 * prioritized, repeatable scrim protocols with measurable target KPIs.
 */

export function generateCoachingDrills(series, analysis, draftAudit = null) {
  const drills = [];

  if (series.title === 'lol') {
    // 1. Unspent Gold Recall Desync Drill
    if (analysis.peakUnspentGoldBlue?.amount >= 2800) {
      drills.push({
        id: 'DRILL-LOL-ECON-01',
        severity: 'CRITICAL',
        category: 'Economy Discipline',
        title: 'Synchronized 90-Second Pre-Objective Reset Protocol',
        evidence: `${series.blueTeam.tag} carried ${analysis.peakUnspentGoldBlue.amount.toLocaleString()} unspent pocket gold at ${analysis.peakUnspentGoldBlue.minute}:00, eroding effective combat power ahead of objective setup.`,
        rootCause: 'Staggered side-lane recall timings delayed item spikes before dragon/Atakhan river contests.',
        scrimDrill: 'Run 3x 15-minute mid-game custom saves (18:00 to 25:00): mandate synchronized 5-man recall 75 seconds before every epic spawn; auto-pause review if team pocket gold exceeds 2,200g inside 45 seconds of spawn.',
        targetKpi: 'Team unspent gold <= 1,800g at T-45s before Baron, Atakhan, and Soul Point spawns.'
      });
    }

    // 2. Vision Deficit Setup Collapse
    if (analysis.visionDeficitWindows?.length > 0) {
      const worst = analysis.visionDeficitWindows.reduce((a, b) => (b.visionDiff < a.visionDiff ? b : a));
      drills.push({
        id: 'DRILL-LOL-VIS-02',
        severity: 'CRITICAL',
        category: 'Vision Control',
        title: 'Baron & Atakhan Two-Wave Support/Jungle Vision Triangle',
        evidence: `${series.blueTeam.tag} fell to ${worst.visionDiff} vision score differential at ${worst.minute}:00${worst.event ? ` (${worst.event})` : ''}.`,
        rootCause: 'Support and jungle swept river independently without mid-wave priority, allowing enemy control-ward traps.',
        scrimDrill: 'Execute 4x 10-minute topside river entry drills: Mid shoves wave at T-60s, Support+Jungle place 2 control wards at tri-brush/pixel before contesting Pit.',
        targetKpi: 'Maintain >= -5 vision differential during minutes 19-26 and >= 2 control wards active in pit quadrant 35s pre-spawn.'
      });
    }

    // 3. Large Negative Win-Prob Swing / Flip Review
    const biggestNegative = [...(analysis.inflections || [])]
      .filter((i) => i.deltaWp < -0.1)
      .sort((a, b) => a.deltaWp - b.deltaWp)[0];
    if (biggestNegative) {
      drills.push({
        id: 'DRILL-LOL-MACRO-03',
        severity: 'HIGH',
        category: 'Macro Setup',
        title: 'Objective Turn-vs-Peel Decision Tree Under Tempo Deficit',
        evidence: `${biggestNegative.deltaPct}% win-probability swing at ${biggestNegative.minute}:00 (${biggestNegative.summary}).`,
        rootCause: `Primary driver: ${biggestNegative.primaryDriver}. Forced river face-check while trailing wave and cooldown tempo.`,
        scrimDrill: 'VOD-to-in-game replay drill: pause 30 seconds before contested Baron/Atakhan calls and drill cross-map trade triggers (Tier 2 tower + opposite jungle camps) whenever smite/flash deficit >= 2.',
        targetKpi: 'Reduce negative single-minute win-probability swings > 12% to <= 1 per Bo5 game.'
      });
    }

    // 4. Fearless Draft Pool Pinch Exploitation / Protection
    if (draftAudit?.pinchAlerts?.length > 0) {
      const oppPinch = draftAudit.pinchAlerts.find((p) => p.side === 'red');
      const ownPinch = draftAudit.pinchAlerts.find((p) => p.side === 'blue');
      if (oppPinch) {
        drills.push({
          id: 'DRILL-LOL-DRAFT-04',
          severity: 'HIGH',
          category: 'Fearless Draft',
          title: `Exploit ${oppPinch.team} ${oppPinch.role} Fearless Choke Point (Game ${draftAudit.gameNumber})`,
          evidence: `${oppPinch.player} (${oppPinch.role}) has only ${oppPinch.remainingCount}/${oppPinch.totalComfort} comfort picks left (${oppPinch.remainingChampions.join(', ') || 'none'}).`,
          rootCause: `Hard Fearless lockouts across Games 1-${draftAudit.gameNumber - 1} depleted ${oppPinch.team}'s primary ${oppPinch.role} engage/tempo pool.`,
          scrimDrill: `Draft 2 scrim blocks starting from Game ${draftAudit.gameNumber} Fearless lockout state: double-ban ${oppPinch.remainingChampions.slice(0, 2).join(' + ')} in Phase 1 and practice punishing off-meta flex responses.`,
          targetKpi: 'Force enemy role onto sub-comfort pick (< 50% scrim WR) and convert >= +600g lane/jungle lead by 14:00.'
        });
      }
      if (ownPinch) {
        drills.push({
          id: 'DRILL-LOL-DRAFT-05',
          severity: 'MEDIUM',
          category: 'Fearless Draft',
          title: `Expand ${ownPinch.player} (${ownPinch.role}) Game 4-5 Pocket Pool`,
          evidence: `${ownPinch.player} has only ${ownPinch.remainingCount} comfort picks remaining in Game ${draftAudit.gameNumber}.`,
          rootCause: 'Early series priority picks overlapped with team primary comfort pool.',
          scrimDrill: 'Assign 2 scrim games exclusively to Tier-A blindable backup picks for Games 4-5.',
          targetKpi: 'Maintain >= 3 scrim-validated comfort champions per role entering Game 4.'
        });
      }
    }

    // 5. Clinical Closing & Next-Game Adaptation Reinforcement (for clean wins with low volatility)
    if (drills.length < 2) {
      drills.push({
        id: 'DRILL-LOL-TEMPO-06',
        severity: 'MEDIUM',
        category: 'Macro Setup',
        title: 'Snowball Conversion: 14-Minute Herald-to-Atakhan Tempo Chain',
        evidence: `Peak win probability reached ${(analysis.peakBlueWinProb * 100).toFixed(1)}% with volatility index ${analysis.volatilityIndex}.`,
        rootCause: 'Strong early plate/grub stacking created mid-lane priority that must stay synchronized into Baron setups.',
        scrimDrill: 'Practice 20-minute Atakhan-to-Baron double-objective conversion without conceding side-lane shutdown bounties.',
        targetKpi: 'Convert >= 85% of +3,000g leads at 15:00 into sub-30-minute Nexus finishes.'
      });
    }
    if (drills.length < 2) {
      drills.push({
        id: 'DRILL-LOL-ADAPT-07',
        severity: 'MEDIUM',
        category: 'Fearless Draft',
        title: `Series Adaptation: Next-Game Counter-Plan Entering Game ${draftAudit?.gameNumber || 2}`,
        evidence: `${draftAudit?.totalUniqueLocked || 10} champions locked across prior games; opponent will adapt side selection and Phase 1 bans.`,
        rootCause: 'Early game victory revealed primary comfort win conditions that become unavailable or target-banned in the next map.',
        scrimDrill: 'Run 1 mock Phase-1 draft drill assuming top 2 signature picks from the prior win are denied; validate secondary win condition (front-to-back vs 1-3-1).',
        targetKpi: 'Maintain balanced AD/AP threat and primary engage across Games 2-5 without comfort drop-off.'
      });
    }
  } else {
    // VALORANT Coaching Drills
    const topOp = analysis.operatorProfile?.[0];
    if (topOp && topOp.rounds >= 4) {
      drills.push({
        id: 'DRILL-VAL-OP-01',
        severity: 'CRITICAL',
        category: 'Operator Counterplay',
        title: `Anti-Operator Utility Protocol on ${series.mapName} ${topOp.angle}`,
        evidence: `Operator presence detected in ${topOp.rounds} rounds at ${topOp.angle} (${topOp.sharePct}% of match; ${topOp.firstBloods} Operator first bloods).`,
        rootCause: 'Dry-peeking primary sniper sightline before initiator recon/flash or controller smoke lands.',
        scrimDrill: `Run 10 live-server attack reps on ${series.mapName} ${topOp.angle}: pair Sova Owl Drone + Omen Paranoia/One-Way Smoke before duelist dash entry.`,
        targetKpi: `Cut enemy Operator first-blood rate on ${topOp.angle} below 15% across 12 attack rounds.`
      });
    }

    if (analysis.blueThriftyLosses >= 1) {
      drills.push({
        id: 'DRILL-VAL-ECON-02',
        severity: 'HIGH',
        category: 'Economy Discipline',
        title: 'Anti-Eco & Anti-Force Spacing Protocol',
        evidence: `${series.blueTeam.tag} dropped ${analysis.blueThriftyLosses} Full Buy round(s) against Force/Eco weaponry.`,
        rootCause: 'Close-angle isolated duels handed Sheriff/Spectre upgrade paths.',
        scrimDrill: 'Drill buddy-system anti-eco defaults: hold long-range crossfires (>20m) and trade every first contact with paired flash utility.',
        targetKpi: 'Achieve >= 90% conversion rate on Full Buy vs Eco/Force rounds.'
      });
    }

    if (analysis.atkPostPlantWinRateBlue < 0.78) {
      drills.push({
        id: 'DRILL-VAL-POST-03',
        severity: 'HIGH',
        category: 'Post-Plant Discipline',
        title: 'Post-Plant Crossfire & Stall Utility Timing',
        evidence: `${series.blueTeam.tag} Attack post-plant win rate was ${(analysis.atkPostPlantWinRateBlue * 100).toFixed(1)}%.`,
        rootCause: 'Early solo swings after spike plant gave defenders 1v1 retake duels before Killjoy/Sova stall utility activated.',
        scrimDrill: 'Run 8 post-plant retake custom rounds (3v3 and 4v4) enforcing contact-off-spike tap discipline and synchronized nanoswarm/shock-dart delays.',
        targetKpi: 'Raise Attack post-plant conversion rate >= 80% on Ascent.'
      });
    }

    drills.push({
      id: 'DRILL-VAL-MID-04',
      severity: 'MEDIUM',
      category: 'Macro Setup',
      title: `Mid-Control Split Conditioning on ${series.mapName}`,
      evidence: `Site hit distribution: A (${analysis.siteStats.A.hits}), B (${analysis.siteStats.B.hits}), Mid (${analysis.siteStats.Mid.hits}); Blue FB conversion ${(analysis.firstBloodConversionBlue * 100).toFixed(1)}%.`,
      rootCause: 'Maintaining Mid Arch/Market pressure prevents early defender fast-rotates between A and B.',
      scrimDrill: 'Script 3 Mid-to-B Market split defaults with timed KAY/O suppression knife on Arch.',
      targetKpi: 'Secure Mid control in >= 40% of gun rounds and hold >= 75% First Blood conversion.'
    });
  }

  return drills;
}
