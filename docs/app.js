import { BUNDLED_SERIES, LOL_CHAMPION_CATALOG } from './engine/datasets.mjs';
import { validateSeriesDataset, normalizeGridSeriesState, parseGridEventsJsonl } from './engine/schema.mjs';
import { analyzeSeries } from './engine/analytics.mjs';
import {
  createDraftSession,
  getNextDraftSlot,
  isChampionAvailable,
  applyDraftAction,
  undoDraftAction,
  computeRoleDepthDepletion,
  analyzeComposition,
  recommendDraftActions
} from './engine/fearless_draft.mjs';
import { generateCoachingDrills } from './engine/coaching_drills.mjs';
import { buildScoutingDossier, renderMarkdownDossier } from './engine/dossier_export.mjs';
import { GridEsportsClient, QUERY_SERIES_STATE } from './engine/grid_client.mjs';

const state = {
  seriesList: [...BUNDLED_SERIES],
  activeSeries: BUNDLED_SERIES[0],
  analysis: null,
  draftSession: null,
  draftMode: 'hard-fearless',
  scrubberIndex: 0,
  playing: false,
  playTimer: null,
  dossierFormat: 'md'
};

const els = {
  seriesSelect: document.getElementById('series-select'),
  seriesTitle: document.getElementById('series-title'),
  seriesMeta: document.getElementById('series-meta'),
  headlineMetrics: document.getElementById('headline-metrics'),

  tabs: [...document.querySelectorAll('[role="tab"]')],
  panels: [...document.querySelectorAll('[role="tabpanel"]')],

  minimapHeading: document.getElementById('minimap-heading'),
  canvas: document.getElementById('tactical-canvas'),
  scrubber: document.getElementById('timeline-scrubber'),
  scrubberReadout: document.getElementById('scrubber-readout'),
  playToggleBtn: document.getElementById('play-toggle-btn'),
  activeEventNote: document.getElementById('active-event-note'),

  chartHeading: document.getElementById('chart-heading'),
  currentWpReadout: document.getElementById('current-wp-readout'),
  wpChartContainer: document.getElementById('wp-chart-container'),
  driversHeading: document.getElementById('drivers-heading'),
  driversBars: document.getElementById('drivers-bars'),
  inflectionsList: document.getElementById('inflections-list'),

  tableHeading: document.getElementById('table-heading'),
  tableSubtitle: document.getElementById('table-subtitle'),
  telemetryThead: document.getElementById('telemetry-thead'),
  telemetryTbody: document.getElementById('telemetry-tbody'),

  draftUnavailableNotice: document.getElementById('draft-unavailable-notice'),
  draftWorkspace: document.getElementById('draft-workspace'),
  switchToLolBtn: document.getElementById('switch-to-lol-btn'),
  draftHeading: document.getElementById('draft-heading'),
  draftTurnStatus: document.getElementById('draft-turn-status'),
  blueDraftTitle: document.getElementById('blue-draft-title'),
  redDraftTitle: document.getElementById('red-draft-title'),
  blueCompSummary: document.getElementById('blue-comp-summary'),
  redCompSummary: document.getElementById('red-comp-summary'),
  blueBans: document.getElementById('blue-bans'),
  redBans: document.getElementById('red-bans'),
  bluePicks: document.getElementById('blue-picks'),
  redPicks: document.getElementById('red-picks'),
  champSearch: document.getElementById('champ-search'),
  roleFilter: document.getElementById('role-filter'),
  draftFeedback: document.getElementById('draft-feedback'),
  championGrid: document.getElementById('champion-grid'),
  intelSideLabel: document.getElementById('intel-side-label'),
  recBansList: document.getElementById('rec-bans-list'),
  recPicksList: document.getElementById('rec-picks-list'),
  lockedCountLabel: document.getElementById('locked-count-label'),
  depletionTbody: document.getElementById('depletion-tbody'),
  draftAutoBtn: document.getElementById('draft-auto-btn'),
  draftUndoBtn: document.getElementById('draft-undo-btn'),
  draftResetBtn: document.getElementById('draft-reset-btn'),

  drillCountLabel: document.getElementById('drill-count-label'),
  drillsList: document.getElementById('drills-list'),
  valorantOpPanel: document.getElementById('valorant-op-panel'),
  opProfileTbody: document.getElementById('op-profile-tbody'),

  dossierPreview: document.getElementById('dossier-preview'),
  gridQueryPreview: document.getElementById('grid-query-preview'),
  copyDossierBtn: document.getElementById('copy-dossier-btn'),
  downloadDossierBtn: document.getElementById('download-dossier-btn'),
  quickExportBtn: document.getElementById('quick-export-btn'),

  gridDialog: document.getElementById('grid-dialog'),
  openGridBtn: document.getElementById('open-grid-btn'),
  openGridBtn2: document.getElementById('open-grid-btn-2'),
  gridFileInput: document.getElementById('grid-file-input'),
  gridPasteInput: document.getElementById('grid-paste-input'),
  parseGridPasteBtn: document.getElementById('parse-grid-paste-btn'),
  loadSampleGridBtn: document.getElementById('load-sample-grid-btn'),
  gridApiKey: document.getElementById('grid-api-key'),
  gridSeriesId: document.getElementById('grid-series-id'),
  fetchGridLiveBtn: document.getElementById('fetch-grid-live-btn'),
  gridDialogStatus: document.getElementById('grid-dialog-status')
};

function init() {
  populateSeriesSelect();
  setupTabs();
  setupDialogFallback();
  bindEvents();
  els.gridQueryPreview.textContent = QUERY_SERIES_STATE;
  loadSeries(state.activeSeries);
}

function populateSeriesSelect() {
  els.seriesSelect.innerHTML = '';
  for (const s of state.seriesList) {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `[${s.title.toUpperCase()}] ${s.blueTeam.name} vs ${s.redTeam.name} (${s.tournament})`;
    if (s.id === state.activeSeries.id) opt.selected = true;
    els.seriesSelect.appendChild(opt);
  }
}

function setupTabs() {
  const activateTab = (targetTab, shouldFocus = false) => {
    for (const tab of els.tabs) {
      const selected = tab === targetTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    const targetPanelId = targetTab.id.replace('tab-', 'panel-');
    for (const panel of els.panels) {
      const isMatch = panel.id === targetPanelId;
      panel.hidden = !isMatch;
      if (isMatch) panel.tabIndex = 0;
      else panel.removeAttribute('tabindex');
    }
    if (shouldFocus) targetTab.focus();
  };

  els.tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % els.tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + els.tabs.length) % els.tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = els.tabs.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        activateTab(els.tabs[nextIdx], true);
      }
    });
  });
}

function setupDialogFallback() {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    els.gridDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, els.gridDialog); });
    els.gridDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, els.gridDialog)) els.gridDialog.close();
    });
  }
}

function bindEvents() {
  els.seriesSelect.addEventListener('change', () => {
    const found = state.seriesList.find((s) => s.id === els.seriesSelect.value);
    if (found) loadSeries(found);
  });

  els.scrubber.addEventListener('input', () => {
    stopPlayback();
    state.scrubberIndex = Number(els.scrubber.value);
    renderTelemetryStep();
  });

  els.playToggleBtn.addEventListener('click', () => {
    if (state.playing) stopPlayback();
    else startPlayback();
  });

  els.switchToLolBtn.addEventListener('click', () => {
    const lolSeries = state.seriesList.find((s) => s.title === 'lol');
    if (lolSeries) {
      els.seriesSelect.value = lolSeries.id;
      loadSeries(lolSeries);
    }
  });

  document.querySelectorAll('input[name="draft-mode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.draftMode = radio.value;
      if (state.activeSeries.title === 'lol') {
        state.draftSession = createDraftSession(state.activeSeries, { mode: state.draftMode });
        els.draftFeedback.textContent = `Switched ruleset to ${state.draftMode}.`;
        renderDraftWorkspace();
        renderDrillsAndDossier();
      }
    });
  });

  els.champSearch.addEventListener('input', () => renderChampionGrid());
  els.roleFilter.addEventListener('change', () => renderChampionGrid());

  els.draftAutoBtn.addEventListener('click', () => {
    if (!state.draftSession) return;
    const slot = getNextDraftSlot(state.draftSession);
    if (!slot) return;
    const recs = recommendDraftActions(state.draftSession, slot.side);
    const chosen = slot.type === 'ban' ? recs.topBans[0] : recs.topPicks[0];
    if (!chosen) {
      els.draftFeedback.textContent = 'No recommendation available for the current slot.';
      return;
    }
    executeDraftPickOrBan(chosen.champion, chosen.role || null);
  });

  els.draftUndoBtn.addEventListener('click', () => {
    if (!state.draftSession) return;
    const undone = undoDraftAction(state.draftSession);
    els.draftFeedback.textContent = undone ? `Reverted ${undone.side} ${undone.type}: ${undone.champion}.` : 'Nothing to undo.';
    renderDraftWorkspace();
    renderDrillsAndDossier();
  });

  els.draftResetBtn.addEventListener('click', () => {
    if (state.activeSeries.title !== 'lol') return;
    state.draftSession = createDraftSession(state.activeSeries, { mode: state.draftMode });
    els.draftFeedback.textContent = 'Draft board reset to clean Game state.';
    renderDraftWorkspace();
    renderDrillsAndDossier();
  });

  document.querySelectorAll('input[name="dossier-format"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.dossierFormat = radio.value;
      renderDrillsAndDossier();
    });
  });

  els.copyDossierBtn.addEventListener('click', async () => {
    const text = els.dossierPreview.textContent;
    try {
      await navigator.clipboard.writeText(text);
      els.copyDossierBtn.textContent = 'Copied';
      setTimeout(() => { els.copyDossierBtn.textContent = 'Copy'; }, 1400);
    } catch {
      els.copyDossierBtn.textContent = 'Copy manually';
    }
  });

  const triggerDownload = () => {
    const { content, ext, mime } = buildActiveDossierOutput();
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stratapulse-${state.activeSeries.id}-dossier.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  els.downloadDossierBtn.addEventListener('click', triggerDownload);
  els.quickExportBtn.addEventListener('click', triggerDownload);

  const openGridDialog = () => {
    els.gridDialogStatus.textContent = '';
    els.gridDialog.showModal();
  };
  els.openGridBtn.addEventListener('click', openGridDialog);
  els.openGridBtn2.addEventListener('click', openGridDialog);

  els.gridFileInput.addEventListener('change', async () => {
    const file = els.gridFileInput.files?.[0];
    if (!file) return;
    const text = await file.text();
    els.gridPasteInput.value = text;
    ingestGridPayloadText(text);
  });

  els.parseGridPasteBtn.addEventListener('click', () => {
    ingestGridPayloadText(els.gridPasteInput.value);
  });

  els.loadSampleGridBtn.addEventListener('click', () => {
    const samplePayload = {
      data: {
        seriesState: {
          id: '2819901',
          startedAt: '2026-12-19T20:00:00Z',
          title: { id: '3', name: 'League of Legends', nameShortened: 'lol' },
          format: 'Bo3',
          games: [
            {
              id: 'g-1',
              sequenceNumber: 1,
              clock: { currentSeconds: 1860 },
              teams: [
                {
                  id: 'c9',
                  name: 'Cloud9',
                  won: true,
                  kills: 18,
                  netWorth: 62400,
                  towersDestroyed: 9,
                  dragons: 4,
                  voidgrubs: 5,
                  barons: 1,
                  visionScore: 242,
                  players: [
                    { name: 'Thanatos', kills: 4, deaths: 1, killAssistsGiven: 9, unitKills: 268, netWorth: 13900, character: { name: 'Ambessa' } },
                    { name: 'Blaber', kills: 5, deaths: 2, killAssistsGiven: 10, unitKills: 215, netWorth: 12800, character: { name: 'Vi' } },
                    { name: 'Loki', kills: 5, deaths: 1, killAssistsGiven: 8, unitKills: 289, netWorth: 14700, character: { name: 'Azir' } },
                    { name: 'Zven', kills: 4, deaths: 2, killAssistsGiven: 9, unitKills: 277, netWorth: 13400, character: { name: 'Kalista' } },
                    { name: 'Vulcan', kills: 0, deaths: 2, killAssistsGiven: 15, unitKills: 34, netWorth: 7600, character: { name: 'Rell' } }
                  ]
                },
                {
                  id: 'g2',
                  name: 'G2 Esports',
                  won: false,
                  kills: 8,
                  netWorth: 52100,
                  towersDestroyed: 3,
                  dragons: 1,
                  voidgrubs: 1,
                  barons: 0,
                  visionScore: 196,
                  players: [
                    { name: 'BrokenBlade', kills: 2, deaths: 4, killAssistsGiven: 4, unitKills: 238, netWorth: 11200, character: { name: 'KSante' } },
                    { name: 'SkewMond', kills: 2, deaths: 4, killAssistsGiven: 5, unitKills: 194, netWorth: 10100, character: { name: 'Skarner' } },
                    { name: 'Caps', kills: 3, deaths: 3, killAssistsGiven: 3, unitKills: 264, netWorth: 12400, character: { name: 'Orianna' } },
                    { name: 'HansSama', kills: 1, deaths: 3, killAssistsGiven: 4, unitKills: 252, netWorth: 11500, character: { name: 'Varus' } },
                    { name: 'Labrov', kills: 0, deaths: 4, killAssistsGiven: 6, unitKills: 31, netWorth: 6900, character: { name: 'Nautilus' } }
                  ]
                }
              ]
            }
          ]
        }
      }
    };
    els.gridPasteInput.value = JSON.stringify(samplePayload, null, 2);
    ingestGridPayloadText(els.gridPasteInput.value);
  });

  els.fetchGridLiveBtn.addEventListener('click', async () => {
    const apiKey = els.gridApiKey.value.trim();
    const seriesId = els.gridSeriesId.value.trim();
    if (!apiKey) {
      els.gridDialogStatus.textContent = 'Enter a GRID x-api-key first, or use Option 1 for instant offline ingestion.';
      return;
    }
    els.gridDialogStatus.textContent = `Querying GRID Series State for series ${seriesId}...`;
    try {
      const client = new GridEsportsClient({ apiKey });
      const normalized = await client.fetchSeriesState(seriesId);
      addAndSelectSeries(normalized);
      els.gridDialogStatus.textContent = `Loaded live GRID series ${seriesId}: ${normalized.blueTeam.name} vs ${normalized.redTeam.name}.`;
    } catch (err) {
      els.gridDialogStatus.textContent = `Live GRID fetch failed (${err.message}). If blocked by browser CORS, run jetbrains/grid-api.http in JetBrains IDE and paste the JSON response above.`;
    }
  });
}

function ingestGridPayloadText(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    els.gridDialogStatus.textContent = 'Paste a GRID Series State JSON payload or Events JSONL stream first.';
    return;
  }
  try {
    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      let normalized;
      if (parsed.timeline || parsed.rounds) {
        const check = validateSeriesDataset(parsed);
        if (!check.valid) throw new Error(check.errors.join('; '));
        normalized = parsed;
      } else {
        normalized = normalizeGridSeriesState(parsed);
      }
      addAndSelectSeries(normalized);
      els.gridDialogStatus.textContent = `Ingested GRID series "${normalized.blueTeam.name} vs ${normalized.redTeam.name}" (${normalized.title.toUpperCase()}).`;
    } else {
      const res = parseGridEventsJsonl(trimmed);
      if (res.parsedEvents.length === 0) {
        throw new Error(res.errors[0] || 'No valid JSONL events detected');
      }
      const typesSummary = Object.entries(res.countsByType).map(([k, v]) => `${k}: ${v}`).join(', ');
      els.gridDialogStatus.textContent = `Parsed ${res.parsedEvents.length} GRID JSONL events (${typesSummary}).`;
    }
  } catch (err) {
    els.gridDialogStatus.textContent = `Parse error: ${err.message}`;
  }
}

function addAndSelectSeries(series) {
  const existingIdx = state.seriesList.findIndex((s) => s.id === series.id);
  if (existingIdx >= 0) state.seriesList[existingIdx] = series;
  else state.seriesList.unshift(series);
  populateSeriesSelect();
  els.seriesSelect.value = series.id;
  loadSeries(series);
}

function loadSeries(series) {
  stopPlayback();
  state.activeSeries = series;
  state.analysis = analyzeSeries(series);
  state.scrubberIndex = Math.max(0, state.analysis.curve.length - 1);

  if (series.title === 'lol') {
    state.draftMode = series.draftMode || 'hard-fearless';
    state.draftSession = createDraftSession(series, { mode: state.draftMode });
    document.querySelectorAll('input[name="draft-mode"]').forEach((r) => {
      r.checked = r.value === state.draftMode;
    });
  } else {
    state.draftSession = null;
  }

  renderHeader();
  els.scrubber.min = '0';
  els.scrubber.max = String(Math.max(0, state.analysis.curve.length - 1));
  els.scrubber.value = String(state.scrubberIndex);

  renderTelemetryStep();
  renderWinProbChart();
  renderInflections();
  renderTelemetryTable();
  renderDraftWorkspace();
  renderDrillsAndDossier();
}

function renderHeader() {
  const s = state.activeSeries;
  const a = state.analysis;
  els.seriesTitle.textContent = `${s.blueTeam.name} vs ${s.redTeam.name}`;
  els.seriesMeta.textContent = `${s.tournament} | Patch ${s.patch} | ${s.format} | GRID Series #${s.gridSeriesId || 'Local'}`;

  const metrics = s.title === 'lol'
    ? [
        { label: `${s.blueTeam.tag} final win prob`, value: `${(a.finalBlueWinProb * 100).toFixed(1)}%`, cls: a.finalBlueWinProb >= 0.5 ? 'blue' : 'red' },
        { label: 'Peak gold lead', value: `+${a.peakGoldLeadBlue.goldDiff.toLocaleString()}g`, cls: 'blue' },
        { label: 'Peak unspent gold', value: `${a.peakUnspentGoldBlue.amount.toLocaleString()}g`, cls: a.peakUnspentGoldBlue.amount >= 2800 ? 'amber' : '' },
        { label: 'Inflection swings', value: String(a.inflections.length), cls: '' }
      ]
    : [
        { label: 'Final map score', value: `${a.finalScore.blue} : ${a.finalScore.red}`, cls: a.finalScore.blue > a.finalScore.red ? 'blue' : 'red' },
        { label: `${s.blueTeam.tag} FB conversion`, value: `${(a.firstBloodConversionBlue * 100).toFixed(0)}%`, cls: 'blue' },
        { label: 'ATK post-plant WR', value: `${(a.atkPostPlantWinRateBlue * 100).toFixed(0)}%`, cls: '' },
        { label: 'Top Op angle', value: a.operatorProfile[0]?.angle || 'None', cls: 'amber' }
      ];

  els.headlineMetrics.innerHTML = metrics.map((m) => `
    <div class="metric-item">
      <span class="metric-label">${m.label}</span>
      <span class="metric-value ${m.cls}">${m.value}</span>
    </div>
  `).join('');
}

function renderTelemetryStep() {
  const s = state.activeSeries;
  const curve = state.analysis.curve;
  const point = curve[state.scrubberIndex] || curve[curve.length - 1];
  if (!point) return;

  if (s.title === 'lol') {
    els.minimapHeading.textContent = "Summoner's Rift tactical replay";
    els.chartHeading.textContent = 'Calibrated win probability & gold swing';
    els.driversHeading.textContent = 'Win-probability factor attribution (logit)';
    els.scrubberReadout.textContent = `${String(point.minute).padStart(2, '0')}:00`;
    els.currentWpReadout.textContent = `${s.blueTeam.tag} ${(point.blueWinProb * 100).toFixed(1)}%`;
    els.activeEventNote.textContent = point.event
      ? `[${point.minute}:00] ${point.event.label}`
      : `[${point.minute}:00] Gold diff ${point.rawGoldDiff >= 0 ? '+' : ''}${point.rawGoldDiff.toLocaleString()}g | Effective diff ${point.effectiveGoldDiff >= 0 ? '+' : ''}${point.effectiveGoldDiff.toLocaleString()}g | Vision ${point.blueVision} vs ${point.redVision}`;

    drawLolMinimap(s, curve, state.scrubberIndex);
    renderLolDrivers(point);
  } else {
    els.minimapHeading.textContent = `${s.mapName} tactical round replay`;
    els.chartHeading.textContent = 'Round win probability & economy trajectory';
    els.driversHeading.textContent = 'Round economy & site control snapshot';
    els.scrubberReadout.textContent = `Round ${point.round}`;
    els.currentWpReadout.textContent = `${s.blueTeam.tag} ${point.blueScore} - ${point.redScore} ${s.redTeam.tag}`;
    els.activeEventNote.textContent = `R${point.round} (${s.blueTeam.tag} ${point.blueSide}): ${point.buyTypeBlue} ($${point.blueLoadout.toLocaleString()}) vs ${point.buyTypeRed} ($${point.redLoadout.toLocaleString()}) | Site ${point.site} | FB: ${point.firstBloodPlayer} (${point.weapon})${point.opAngle ? ` | Op: ${point.opAngle}` : ''}`;

    drawValorantMinimap(s, curve, state.scrubberIndex);
    renderValorantDrivers(point, state.analysis);
  }

  highlightChartMarker();
}

function drawLolMinimap(series, curve, idx) {
  const ctx = els.canvas.getContext('2d');
  const w = els.canvas.width;
  const h = els.canvas.height;
  const sx = (x) => (x / 1000) * w;
  const sy = (y) => (y / 1000) * h;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#091322';
  ctx.fillRect(0, 0, w, h);

  // Subtle tactical grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let g = 1; g < 10; g++) {
    const p = (g / 10) * w;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
  }

  // Diagonal River
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.24)';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx(170), sy(170));
  ctx.lineTo(sx(830), sy(830));
  ctx.stroke();

  // Three Lanes
  ctx.strokeStyle = 'rgba(159, 179, 204, 0.25)';
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sx(120), sy(880)); ctx.lineTo(sx(120), sy(120)); ctx.lineTo(sx(880), sy(120));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx(120), sy(880)); ctx.lineTo(sx(880), sy(880)); ctx.lineTo(sx(880), sy(120));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx(120), sy(880)); ctx.lineTo(sx(880), sy(120));
  ctx.stroke();

  // Blue & Red Nexuses
  drawCircle(ctx, sx(125), sy(875), 22, 'rgba(14, 165, 233, 0.25)', '#38bdf8', 2);
  drawCircle(ctx, sx(875), sy(125), 22, 'rgba(244, 63, 94, 0.25)', '#fb7185', 2);
  drawLabel(ctx, series.blueTeam.tag, sx(125), sy(879), '#38bdf8');
  drawLabel(ctx, series.redTeam.tag, sx(875), sy(129), '#fb7185');

  // Baron & Dragon Pits
  drawCircle(ctx, sx(335), sy(310), 20, 'rgba(168, 85, 247, 0.16)', 'rgba(192, 132, 252, 0.7)', 1.5);
  drawLabel(ctx, 'BARON', sx(335), sy(283), '#cbd5e1', 10);
  drawCircle(ctx, sx(675), sy(695), 20, 'rgba(245, 158, 11, 0.16)', 'rgba(251, 191, 36, 0.75)', 1.5);
  drawLabel(ctx, 'DRAGON', sx(675), sy(730), '#cbd5e1', 10);

  const activeFrame = curve[idx];
  const currentMinute = activeFrame?.minute ?? 0;

  // Vision wards active around current minute
  for (const ward of series.spatialTelemetry?.wards || []) {
    if (ward.minute <= currentMinute && currentMinute - ward.minute <= 6) {
      const color = ward.team === 'blue' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(251, 113, 133, 0.22)';
      const stroke = ward.team === 'blue' ? '#38bdf8' : '#fb7185';
      drawCircle(ctx, sx(ward.x), sy(ward.y), 26, color, stroke, 1);
      drawCircle(ctx, sx(ward.x), sy(ward.y), 4, stroke, '#ffffff', 1);
    }
  }

  // Historical events up to current minute
  for (let i = 0; i <= idx; i++) {
    const f = curve[i];
    if (!f.event) continue;
    const isCurrent = i === idx;
    const x = sx(f.event.x);
    const y = sy(f.event.y);
    const color = f.event.team === 'blue' ? '#38bdf8' : '#fb7185';

    if (isCurrent) {
      drawCircle(ctx, x, y, 22, 'rgba(251, 191, 36, 0.22)', '#fbbf24', 2);
    }
    drawCircle(ctx, x, y, isCurrent ? 9 : 6, color, '#0b1220', 2);
    if (isCurrent) {
      drawLabel(ctx, `${f.event.type} (${f.minute}m)`, Math.min(w - 65, Math.max(65, x)), Math.max(24, y - 26), '#fbbf24', 11);
    }
  }
}

function drawValorantMinimap(series, curve, idx) {
  const ctx = els.canvas.getContext('2d');
  const w = els.canvas.width;
  const h = els.canvas.height;
  const sx = (x) => (x / 1000) * w;
  const sy = (y) => (y / 1000) * h;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#091322';
  ctx.fillRect(0, 0, w, h);

  // Ascent architectural zones
  ctx.strokeStyle = 'rgba(159, 179, 204, 0.28)';
  ctx.fillStyle = 'rgba(23, 35, 59, 0.72)';
  ctx.lineWidth = 2;

  const rects = [
    { x: 165, y: 200, w: 185, h: 170, label: 'A SITE' },
    { x: 650, y: 200, w: 185, h: 170, label: 'B SITE' },
    { x: 405, y: 315, w: 190, h: 215, label: 'MID COURTYARD' },
    { x: 205, y: 370, w: 95, h: 160, label: 'A MAIN' },
    { x: 695, y: 370, w: 95, h: 160, label: 'B MAIN' },
    { x: 320, y: 80,  w: 360, h: 90,  label: 'DEF SPAWN' },
    { x: 320, y: 790, w: 360, h: 90,  label: 'ATK SPAWN' }
  ];

  for (const r of rects) {
    ctx.fillRect(sx(r.x), sy(r.y), sx(r.w), sy(r.h));
    ctx.strokeRect(sx(r.x), sy(r.y), sx(r.w), sy(r.h));
    drawLabel(ctx, r.label, sx(r.x + r.w / 2), sy(r.y + r.h / 2 + 4), '#9fb3cc', 11);
  }

  // Operator sightline highlight if active in round
  const active = curve[idx];
  if (active?.opAngle === 'A-Main') {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(sx(255), sy(260));
    ctx.lineTo(sx(255), sy(485));
    ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'OP SIGHTLINE', sx(255), sy(508), '#fbbf24', 10);
  } else if (active?.opAngle === 'Mid-Arch') {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(sx(520), sy(310));
    ctx.lineTo(sx(485), sy(520));
    ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'OP ARCH', sx(505), sy(540), '#fbbf24', 10);
  }

  // Plot prior round contact points faintly, active round brightly
  for (let i = 0; i <= idx; i++) {
    const r = curve[i];
    const isCurrent = i === idx;
    const color = r.winner === 'blue' ? '#38bdf8' : '#fb7185';
    drawCircle(ctx, sx(r.x), sy(r.y), isCurrent ? 10 : 4.5, color, isCurrent ? '#fbbf24' : '#0b1220', isCurrent ? 2.5 : 1);
  }

  // Active round utility placements
  for (const u of active?.utility || []) {
    const stroke = u.team === 'blue' ? '#38bdf8' : '#fb7185';
    drawCircle(ctx, sx(u.x), sy(u.y), 24, 'rgba(56, 189, 248, 0.16)', stroke, 1.5);
    drawLabel(ctx, u.ability, sx(u.x), sy(u.y) - 28, '#f1f5f9', 10);
  }
}

function drawCircle(ctx, x, y, r, fill, stroke, lineWidth = 1.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function drawLabel(ctx, text, x, y, color = '#f1f5f9', size = 11) {
  ctx.font = `600 ${size}px Inter, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}

function renderLolDrivers(point) {
  const labels = {
    gold: 'Effective gold',
    xp: 'Experience',
    structures: 'Structures',
    objectives: 'Drakes / Atakhan / Grubs',
    buffs: 'Baron / Elder buff',
    vision: 'Vision control'
  };
  els.driversBars.innerHTML = Object.entries(point.drivers).map(([key, val]) => {
    const pct = Math.min(50, Math.abs(val) * 32);
    const left = val >= 0 ? 50 : 50 - pct;
    const color = val >= 0 ? 'var(--accent-blue)' : 'var(--accent-red)';
    return `
      <div class="driver-row">
        <div class="driver-head">
          <span>${labels[key] || key}</span>
          <span style="color:${color}">${val >= 0 ? '+' : ''}${val.toFixed(2)}</span>
        </div>
        <div class="driver-track">
          <div class="driver-fill" style="left:${left}%;width:${pct}%;background:${color}"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderValorantDrivers(point, analysis) {
  const items = [
    { label: 'Loadout diff', val: `${point.loadoutDiff >= 0 ? '+' : ''}$${point.loadoutDiff.toLocaleString()}`, pos: point.loadoutDiff >= 0 },
    { label: 'A Site hits', val: `${analysis.siteStats.A.hits} (${analysis.siteStats.A.blueWins}W)`, pos: true },
    { label: 'B Site hits', val: `${analysis.siteStats.B.hits} (${analysis.siteStats.B.blueWins}W)`, pos: true },
    { label: 'Mid splits', val: `${analysis.siteStats.Mid.hits} (${analysis.siteStats.Mid.blueWins}W)`, pos: true }
  ];
  els.driversBars.innerHTML = items.map((it) => `
    <div class="driver-row">
      <div class="driver-head">
        <span>${it.label}</span>
        <span style="color:${it.pos ? 'var(--accent-blue)' : 'var(--accent-red)'}">${it.val}</span>
      </div>
    </div>
  `).join('');
}

function renderWinProbChart() {
  const curve = state.analysis.curve;
  if (!curve.length) return;
  const W = 680;
  const H = 220;
  const pad = { top: 18, right: 20, bottom: 28, left: 42 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const xAt = (i) => pad.left + (i / Math.max(1, curve.length - 1)) * plotW;
  const yAt = (wp) => pad.top + (1 - wp) * plotH;

  const linePoints = curve.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.blueWinProb).toFixed(1)}`).join(' ');
  const areaPoints = `${xAt(0).toFixed(1)},${yAt(0.5).toFixed(1)} ${linePoints} ${xAt(curve.length - 1).toFixed(1)},${yAt(0.5).toFixed(1)}`;

  const dots = curve.map((p, i) => {
    const isInflection = state.analysis.inflections.some((inf) => (inf.minute != null ? inf.minute === p.minute : inf.round === p.round));
    return `
      <circle
        class="chart-node"
        data-idx="${i}"
        cx="${xAt(i).toFixed(1)}"
        cy="${yAt(p.blueWinProb).toFixed(1)}"
        r="${isInflection ? 5.5 : 3.2}"
        fill="${isInflection ? '#fbbf24' : '#38bdf8'}"
        stroke="#0b1220"
        stroke-width="1.5"
        style="cursor:pointer"
      >
        <title>${p.minute != null ? `${p.minute}:00` : `R${p.round}`} | ${(p.blueWinProb * 100).toFixed(1)}% Blue WP</title>
      </circle>
    `;
  }).join('');

  els.wpChartContainer.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Win probability over match duration">
      <line x1="${pad.left}" y1="${yAt(0.75)}" x2="${W - pad.right}" y2="${yAt(0.75)}" stroke="#1e2d4a" stroke-dasharray="3 4"/>
      <line x1="${pad.left}" y1="${yAt(0.5)}" x2="${W - pad.right}" y2="${yAt(0.5)}" stroke="#32486f" stroke-width="1.2"/>
      <line x1="${pad.left}" y1="${yAt(0.25)}" x2="${W - pad.right}" y2="${yAt(0.25)}" stroke="#1e2d4a" stroke-dasharray="3 4"/>
      <text x="6" y="${yAt(0.95) + 4}" fill="#7e95b3" font-size="11">100%</text>
      <text x="12" y="${yAt(0.5) + 4}" fill="#9fb3cc" font-size="11">50%</text>
      <text x="18" y="${yAt(0.05) + 4}" fill="#7e95b3" font-size="11">0%</text>
      <polygon points="${areaPoints}" fill="rgba(14, 165, 233, 0.14)"/>
      <polyline points="${linePoints}" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linejoin="round"/>
      <line id="active-chart-cursor" x1="${xAt(state.scrubberIndex)}" y1="${pad.top}" x2="${xAt(state.scrubberIndex)}" y2="${H - pad.bottom}" stroke="#fbbf24" stroke-width="1.4" stroke-dasharray="4 3"/>
      ${dots}
      <text x="${pad.left}" y="${H - 6}" fill="#7e95b3" font-size="11">${state.activeSeries.title === 'lol' ? '0:00' : 'R1'}</text>
      <text x="${W - pad.right - 28}" y="${H - 6}" fill="#7e95b3" font-size="11">${state.activeSeries.title === 'lol' ? `${curve[curve.length - 1].minute}:00` : `R${curve[curve.length - 1].round}`}</text>
    </svg>
  `;

  els.wpChartContainer.querySelectorAll('.chart-node').forEach((node) => {
    node.addEventListener('click', () => {
      stopPlayback();
      state.scrubberIndex = Number(node.dataset.idx);
      els.scrubber.value = String(state.scrubberIndex);
      renderTelemetryStep();
    });
  });
}

function highlightChartMarker() {
  const cursor = document.getElementById('active-chart-cursor');
  const curve = state.analysis.curve;
  if (!cursor || !curve.length) return;
  const x = 42 + (state.scrubberIndex / Math.max(1, curve.length - 1)) * (680 - 62);
  cursor.setAttribute('x1', x.toFixed(1));
  cursor.setAttribute('x2', x.toFixed(1));
}

function renderInflections() {
  const infs = state.analysis.inflections || [];
  if (infs.length === 0) {
    els.inflectionsList.innerHTML = '<li class="muted-meta">No large single-step win-probability swings detected in this series.</li>';
    return;
  }
  els.inflectionsList.innerHTML = infs.map((inf) => {
    const label = inf.minute != null ? `${inf.minute}:00` : `R${inf.round}`;
    const idx = state.analysis.curve.findIndex((p) => (inf.minute != null ? p.minute === inf.minute : p.round === inf.round));
    return `
      <li>
        <button type="button" class="inflection-btn" data-jump-idx="${Math.max(0, idx)}">
          <span><strong>${label}</strong> ${inf.summary}</span>
          <span class="swing-delta ${inf.deltaPct >= 0 ? 'pos' : 'neg'}">${inf.deltaPct >= 0 ? '+' : ''}${inf.deltaPct}%</span>
        </button>
      </li>
    `;
  }).join('');

  els.inflectionsList.querySelectorAll('[data-jump-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopPlayback();
      state.scrubberIndex = Number(btn.dataset.jumpIdx);
      els.scrubber.value = String(state.scrubberIndex);
      renderTelemetryStep();
    });
  });
}

function renderTelemetryTable() {
  const s = state.activeSeries;
  if (s.title === 'lol') {
    els.tableHeading.textContent = `Featured Game ${s.featuredGameNumber || 1} player telemetry`;
    els.tableSubtitle.textContent = '10-player combat, gold, vision & 15-minute lane differential';
    els.telemetryThead.innerHTML = `
      <tr>
        <th>Team</th>
        <th>Player</th>
        <th>Role</th>
        <th>Champion</th>
        <th>K / D / A</th>
        <th>CS</th>
        <th>Gold</th>
        <th>DMG%</th>
        <th>Vision</th>
        <th>GD@15</th>
      </tr>
    `;
    const rows = s.spatialTelemetry?.playerStats || [];
    els.telemetryTbody.innerHTML = rows.map((p) => `
      <tr>
        <td class="${p.team === 'blue' ? 'team-blue' : 'team-red'}">${p.team === 'blue' ? s.blueTeam.tag : s.redTeam.tag}</td>
        <th>${p.name}</th>
        <td>${p.role}</td>
        <td>${p.champion}</td>
        <td>${p.kills} / ${p.deaths} / ${p.assists}</td>
        <td>${p.cs}</td>
        <td>${p.gold.toLocaleString()}</td>
        <td>${(p.dmgShare * 100).toFixed(0)}%</td>
        <td>${p.vision}</td>
        <td class="${p.gd15 >= 0 ? 'team-blue' : 'team-red'}">${p.gd15 >= 0 ? '+' : ''}${p.gd15}</td>
      </tr>
    `).join('');
  } else {
    els.tableHeading.textContent = `${s.mapName} round-by-round economy & tactical log`;
    els.tableSubtitle.textContent = '24-round buy classification, site hits, first blood & Operator angles';
    els.telemetryThead.innerHTML = `
      <tr>
        <th>Round</th>
        <th>${s.blueTeam.tag} side</th>
        <th>Winner</th>
        <th>${s.blueTeam.tag} buy</th>
        <th>${s.redTeam.tag} buy</th>
        <th>Site</th>
        <th>First blood</th>
        <th>Weapon</th>
        <th>Op angle</th>
      </tr>
    `;
    els.telemetryTbody.innerHTML = s.rounds.map((r) => `
      <tr>
        <th>R${r.round}</th>
        <td>${r.blueSide}</td>
        <td class="${r.winner === 'blue' ? 'team-blue' : 'team-red'}">${r.winner === 'blue' ? s.blueTeam.tag : s.redTeam.tag}</td>
        <td>${r.buyTypeBlue} ($${r.blueLoadout.toLocaleString()})</td>
        <td>${r.buyTypeRed} ($${r.redLoadout.toLocaleString()})</td>
        <td>${r.site}</td>
        <td>${r.firstBloodPlayer}</td>
        <td>${r.weapon}</td>
        <td>${r.opAngle || '-'}</td>
      </tr>
    `).join('');
  }
}

function renderDraftWorkspace() {
  if (state.activeSeries.title !== 'lol' || !state.draftSession) {
    els.draftUnavailableNotice.hidden = false;
    els.draftWorkspace.hidden = true;
    return;
  }

  els.draftUnavailableNotice.hidden = true;
  els.draftWorkspace.hidden = false;

  const session = state.draftSession;
  const slot = getNextDraftSlot(session);
  const depletion = computeRoleDepthDepletion(session);
  const recs = recommendDraftActions(session, slot?.side || 'blue');
  const blueComp = analyzeComposition(session.bluePicks);
  const redComp = analyzeComposition(session.redPicks);

  els.draftHeading.textContent = `Game ${session.gameNumber} Fearless Draft (${session.mode})`;
  els.draftTurnStatus.textContent = slot
    ? `Step ${slot.step}/20 (${slot.phase}): ${slot.side === 'blue' ? session.blueTeam.name : session.redTeam.name} to ${slot.type.toUpperCase()}`
    : 'Draft complete (20/20 steps locked)';

  els.blueDraftTitle.textContent = `${session.blueTeam.name} (Blue)`;
  els.redDraftTitle.textContent = `${session.redTeam.name} (Red)`;
  els.blueCompSummary.textContent = `AD ${blueComp.damageCounts.AD} / AP ${blueComp.damageCounts.AP} / Mix ${blueComp.damageCounts.Mixed}`;
  els.redCompSummary.textContent = `AD ${redComp.damageCounts.AD} / AP ${redComp.damageCounts.AP} / Mix ${redComp.damageCounts.Mixed}`;

  renderBanRow(els.blueBans, session.blueBans);
  renderBanRow(els.redBans, session.redBans);
  renderPickList(els.bluePicks, session.bluePicks, slot?.side === 'blue' && slot?.type === 'pick');
  renderPickList(els.redPicks, session.redPicks, slot?.side === 'red' && slot?.type === 'pick');

  renderChampionGrid();

  // Recommendations
  els.intelSideLabel.textContent = `Active side: ${recs.teamName} (${recs.nextActionType})`;
  els.recBansList.innerHTML = recs.topBans.map((b) => `
    <li>
      <button type="button" class="rec-item" data-rec-champ="${b.champion}" data-rec-type="ban">
        <div class="rec-top"><span>Ban ${b.champion}</span><span>Score ${b.score}</span></div>
        <div class="rec-reason">${b.rationale}</div>
      </button>
    </li>
  `).join('');

  els.recPicksList.innerHTML = recs.topPicks.map((p) => `
    <li>
      <button type="button" class="rec-item" data-rec-champ="${p.champion}" data-rec-role="${p.role}" data-rec-type="pick">
        <div class="rec-top"><span>Pick ${p.champion} (${p.role})</span><span>Score ${p.score}</span></div>
        <div class="rec-reason">${p.rationale}</div>
      </button>
    </li>
  `).join('');

  document.querySelectorAll('[data-rec-champ]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const currentSlot = getNextDraftSlot(state.draftSession);
      if (!currentSlot) return;
      if (btn.dataset.recType !== currentSlot.type) {
        els.draftFeedback.textContent = `Current step requires a ${currentSlot.type.toUpperCase()}; select from ${currentSlot.type}s or champion grid.`;
        return;
      }
      executeDraftPickOrBan(btn.dataset.recChamp, btn.dataset.recRole || null);
    });
  });

  // Depletion Table
  els.lockedCountLabel.textContent = `${depletion.totalUniqueLocked} champions locked from prior games`;
  const allRows = [
    ...depletion.blue.map((r) => ({ ...r, team: session.blueTeam.tag, cls: 'team-blue' })),
    ...depletion.red.map((r) => ({ ...r, team: session.redTeam.tag, cls: 'team-red' }))
  ];
  els.depletionTbody.innerHTML = allRows.map((r) => `
    <tr>
      <td class="${r.cls}">${r.team}</td>
      <th>${r.player}</th>
      <td>${r.role}</td>
      <td>${r.remainingCount} / ${r.totalComfort}</td>
      <td><span class="status-cell status-${r.riskLevel}">${r.riskLevel}</span></td>
      <td>${r.remainingChampions.join(', ') || 'Pool exhausted'}</td>
    </tr>
  `).join('');
}

function renderBanRow(container, bans) {
  let html = '';
  for (let i = 0; i < 5; i++) {
    const c = bans[i];
    html += `<div class="ban-slot ${c ? 'filled' : ''}">${c || `B${i + 1}`}</div>`;
  }
  container.innerHTML = html;
}

function renderPickList(container, picks, isActivePickTurn) {
  let html = '';
  for (let i = 0; i < 5; i++) {
    const p = picks[i];
    const isNext = !p && i === picks.length && isActivePickTurn;
    if (p) {
      html += `<li class="pick-slot"><strong>${p.champion}</strong><span class="muted-meta">${p.role} (${p.damage})</span></li>`;
    } else {
      html += `<li class="pick-slot empty ${isNext ? 'active-turn' : ''}"><span>Pick ${i + 1}</span><span>${isNext ? 'On clock' : 'Open'}</span></li>`;
    }
  }
  container.innerHTML = html;
}

function renderChampionGrid() {
  const session = state.draftSession;
  if (!session) return;
  const slot = getNextDraftSlot(session);
  const query = els.champSearch.value.trim().toLowerCase();
  const roleFilter = els.roleFilter.value;
  const side = slot?.side || 'blue';
  const actionType = slot?.type || 'pick';

  const entries = Object.entries(LOL_CHAMPION_CATALOG).filter(([name, meta]) => {
    if (query && !name.toLowerCase().includes(query)) return false;
    if (roleFilter !== 'ALL' && !meta.roles.includes(roleFilter)) return false;
    return true;
  });

  els.championGrid.innerHTML = entries.map(([name, meta]) => {
    const check = slot ? isChampionAvailable(session, name, side, actionType) : { allowed: false, reason: 'Draft complete' };
    const lockGame = side === 'blue' ? session.blueLocked.get(name) : session.redLocked.get(name);
    const subLabel = lockGame
      ? `Locked G${lockGame}`
      : !check.allowed
        ? 'Drafted'
        : `${meta.roles[0]} | ${meta.damage}`;

    return `
      <button type="button" class="champ-tile ${lockGame ? 'locked' : ''}" data-champ="${name}" ${check.allowed ? '' : 'disabled'} title="${check.reason || `Click to ${actionType} ${name}`}">
        <span class="champ-name">${name}</span>
        <span class="champ-sub">${subLabel}</span>
      </button>
    `;
  }).join('');

  els.championGrid.querySelectorAll('[data-champ]').forEach((btn) => {
    btn.addEventListener('click', () => executeDraftPickOrBan(btn.dataset.champ));
  });
}

function executeDraftPickOrBan(champion, role = null) {
  try {
    applyDraftAction(state.draftSession, { champion, role });
    const last = state.draftSession.actionLog[state.draftSession.actionLog.length - 1];
    els.draftFeedback.textContent = `Step ${last.step}: ${last.side === 'blue' ? state.draftSession.blueTeam.tag : state.draftSession.redTeam.tag} ${last.type}ed ${last.champion}.`;
    renderDraftWorkspace();
    renderDrillsAndDossier();
  } catch (err) {
    els.draftFeedback.textContent = err.message;
  }
}

function buildActiveDossierOutput() {
  const s = state.activeSeries;
  const a = state.analysis;
  const draftAudit = state.draftSession ? computeRoleDepthDepletion(state.draftSession) : null;
  const recs = state.draftSession ? recommendDraftActions(state.draftSession, 'blue') : null;
  const drills = generateCoachingDrills(s, a, draftAudit);
  const dossier = buildScoutingDossier(s, a, draftAudit, recs, drills);

  if (state.dossierFormat === 'json') {
    return {
      dossier,
      drills,
      content: JSON.stringify(dossier, null, 2),
      ext: 'json',
      mime: 'application/json'
    };
  }
  return {
    dossier,
    drills,
    content: renderMarkdownDossier(dossier),
    ext: 'md',
    mime: 'text/markdown'
  };
}

function renderDrillsAndDossier() {
  const { drills, content } = buildActiveDossierOutput();
  els.drillCountLabel.textContent = `${drills.length} prioritized coaching drills`;
  els.drillsList.innerHTML = drills.map((d) => `
    <article class="drill-item sev-${d.severity}">
      <div class="drill-head">
        <h3>${d.title}</h3>
        <span class="status-cell status-${d.severity}">${d.severity}</span>
      </div>
      <div class="drill-meta">${d.category} | ${d.id}</div>
      <p class="drill-field"><strong>Evidence:</strong> ${d.evidence}</p>
      <p class="drill-field"><strong>Root cause:</strong> ${d.rootCause}</p>
      <p class="drill-field"><strong>Scrim drill:</strong> ${d.scrimDrill}</p>
      <p class="drill-field"><strong>Target KPI:</strong> ${d.targetKpi}</p>
    </article>
  `).join('');

  if (state.activeSeries.title === 'valorant') {
    els.valorantOpPanel.hidden = false;
    els.opProfileTbody.innerHTML = (state.analysis.operatorProfile || []).map((o) => `
      <tr>
        <th>${o.angle}</th>
        <td>${o.rounds}</td>
        <td>${o.sharePct}%</td>
        <td>${(o.opTeamWinRate * 100).toFixed(1)}%</td>
        <td>${o.firstBloods}</td>
      </tr>
    `).join('');
  } else {
    els.valorantOpPanel.hidden = true;
  }

  els.dossierPreview.textContent = content;
}

function startPlayback() {
  state.playing = true;
  els.playToggleBtn.textContent = 'Pause';
  if (state.scrubberIndex >= state.analysis.curve.length - 1) {
    state.scrubberIndex = 0;
  }
  state.playTimer = setInterval(() => {
    state.scrubberIndex++;
    if (state.scrubberIndex >= state.analysis.curve.length) {
      stopPlayback();
      return;
    }
    els.scrubber.value = String(state.scrubberIndex);
    renderTelemetryStep();
  }, 650);
}

function stopPlayback() {
  state.playing = false;
  els.playToggleBtn.textContent = 'Play';
  if (state.playTimer) {
    clearInterval(state.playTimer);
    state.playTimer = null;
  }
}

init();
