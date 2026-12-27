import test from 'node:test';
import assert from 'node:assert/strict';

import { BUNDLED_SERIES } from '../src/engine/datasets.mjs';
import {
  validateSeriesDataset,
  normalizeGridSeriesState,
  parseGridEventsJsonl
} from '../src/engine/schema.mjs';
import { GridEsportsClient, GRID_ENDPOINTS } from '../src/engine/grid_client.mjs';

test('all bundled esports datasets pass strict schema validation', () => {
  assert.ok(BUNDLED_SERIES.length >= 3);
  for (const s of BUNDLED_SERIES) {
    const res = validateSeriesDataset(s);
    assert.equal(res.valid, true, `Dataset ${s.id} failed validation: ${res.errors.join(', ')}`);
    assert.equal(res.errors.length, 0);
  }
});

test('validateSeriesDataset rejects malformed payloads and non-monotonic timelines', () => {
  const badTitle = validateSeriesDataset({ id: 'x', title: 'dota2', blueTeam: { name: 'A' }, redTeam: { name: 'B' } });
  assert.equal(badTitle.valid, false);
  assert.match(badTitle.errors.join(' '), /Unsupported title/);

  const nonMonotonic = validateSeriesDataset({
    id: 'bad-lol',
    title: 'lol',
    blueTeam: { name: 'A' },
    redTeam: { name: 'B' },
    timeline: [
      { minute: 10, blueGold: 15000, redGold: 15000 },
      { minute: 8, blueGold: 16000, redGold: 15500 }
    ]
  });
  assert.equal(nonMonotonic.valid, false);
  assert.match(nonMonotonic.errors.join(' '), /Non-monotonic/);
});

test('normalizeGridSeriesState converts official GRID LoL GraphQL response into valid StrataPulse dataset', () => {
  const mockGridLol = {
    data: {
      seriesState: {
        id: '2800001',
        startedAt: '2026-12-10T18:00:00Z',
        title: { id: '3', name: 'League of Legends', nameShortened: 'lol' },
        format: 'Bo3',
        games: [
          {
            id: 'g1',
            sequenceNumber: 1,
            clock: { currentSeconds: 1920 },
            teams: [
              {
                id: 'c9',
                name: 'Cloud9',
                won: true,
                kills: 15,
                netWorth: 61000,
                towersDestroyed: 8,
                dragons: 4,
                barons: 1,
                players: [
                  { name: 'Thanatos', kills: 4, deaths: 1, killAssistsGiven: 6, unitKills: 260, netWorth: 13500, character: { name: 'Rumble' } },
                  { name: 'Blaber', kills: 5, deaths: 2, killAssistsGiven: 8, unitKills: 210, netWorth: 12500, character: { name: 'Vi' } },
                  { name: 'Loki', kills: 3, deaths: 1, killAssistsGiven: 7, unitKills: 280, netWorth: 14100, character: { name: 'Azir' } },
                  { name: 'Zven', kills: 3, deaths: 1, killAssistsGiven: 6, unitKills: 270, netWorth: 13200, character: { name: 'Kalista' } },
                  { name: 'Vulcan', kills: 0, deaths: 2, killAssistsGiven: 13, unitKills: 35, netWorth: 7700, character: { name: 'Rell' } }
                ]
              },
              {
                id: 'opp',
                name: 'Opponent',
                won: false,
                kills: 7,
                netWorth: 52000,
                towersDestroyed: 3,
                dragons: 1,
                barons: 0,
                players: [
                  { name: 'Top2', kills: 1, deaths: 3, killAssistsGiven: 3, unitKills: 230, netWorth: 11000, character: { name: 'KSante' } },
                  { name: 'Jng2', kills: 2, deaths: 4, killAssistsGiven: 3, unitKills: 190, netWorth: 10000, character: { name: 'Sejuani' } },
                  { name: 'Mid2', kills: 2, deaths: 3, killAssistsGiven: 2, unitKills: 260, netWorth: 12000, character: { name: 'Orianna' } },
                  { name: 'Bot2', kills: 2, deaths: 2, killAssistsGiven: 2, unitKills: 250, netWorth: 11800, character: { name: 'Varus' } },
                  { name: 'Sup2', kills: 0, deaths: 3, killAssistsGiven: 5, unitKills: 30, netWorth: 7200, character: { name: 'Renata' } }
                ]
              }
            ]
          }
        ]
      }
    }
  };

  const normalized = normalizeGridSeriesState(mockGridLol);
  const check = validateSeriesDataset(normalized);
  assert.equal(check.valid, true, check.errors.join(', '));
  assert.equal(normalized.title, 'lol');
  assert.equal(normalized.fearlessHistory.length, 1);
  assert.equal(normalized.spatialTelemetry.playerStats.length, 10);
});

test('normalizeGridSeriesState converts official GRID VALORANT GraphQL response', () => {
  const mockGridVal = {
    data: {
      seriesState: {
        id: '2800009',
        title: { id: '6', name: 'VALORANT', nameShortened: 'val' },
        format: 'Bo3',
        games: [
          {
            id: 'vg1',
            sequenceNumber: 1,
            map: { name: 'Ascent' },
            teams: [
              { id: 'c9', name: 'Cloud9', players: [{ name: 'OXY', character: { name: 'Jett' } }] },
              { id: 'sen', name: 'Sentinels', players: [{ name: 'zekken', character: { name: 'Jett' } }] }
            ],
            segments: [
              { sequenceNumber: 1, teams: [{ side: 'defender', won: true, loadoutValue: 3900 }, { side: 'attacker', won: false, loadoutValue: 3800 }] },
              { sequenceNumber: 2, teams: [{ side: 'defender', won: false, loadoutValue: 14200 }, { side: 'attacker', won: true, loadoutValue: 9200 }] }
            ]
          }
        ]
      }
    }
  };

  const normalized = normalizeGridSeriesState(mockGridVal);
  const check = validateSeriesDataset(normalized);
  assert.equal(check.valid, true, check.errors.join(', '));
  assert.equal(normalized.title, 'valorant');
  assert.equal(normalized.rounds.length, 2);
});

test('parseGridEventsJsonl parses multi-event GRID JSONL lines and flags malformed lines', () => {
  const sample = [
    JSON.stringify({ sequenceNumber: 1, occurredAt: '2026-12-01T12:00:00Z', events: [{ type: 'team-killed-npc', actor: { id: 'c9' }, target: { id: 'baron' } }] }),
    JSON.stringify({ sequenceNumber: 2, occurredAt: '2026-12-01T12:01:00Z', events: [{ type: 'player-killed-player', actor: { state: { name: 'Blaber' } }, target: { state: { name: 'UmTi' } } }] }),
    '{broken-json'
  ].join('\n');

  const res = parseGridEventsJsonl(sample);
  assert.equal(res.totalLines, 3);
  assert.equal(res.parsedEvents.length, 2);
  assert.equal(res.countsByType['team-killed-npc'], 1);
  assert.equal(res.countsByType['player-killed-player'], 1);
  assert.equal(res.errors.length, 1);
});

test('GridEsportsClient handles mocked GraphQL, File Download, auth errors, and rate-limit guard', async () => {
  const calls = [];
  const mockFetch = async (url, opts) => {
    calls.push({ url, opts });
    if (url.includes('/central-data/graphql')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { titles: [{ id: '3', name: 'League of Legends', nameShortened: 'lol' }] } })
      };
    }
    if (url.includes('/file-download/')) {
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ sequenceNumber: 1, events: [{ type: 'series-started-game' }] })
      };
    }
    return { ok: false, status: 401, json: async () => ({}) };
  };

  // Missing key rejects immediately
  const noKeyClient = new GridEsportsClient({ apiKey: '', fetchImpl: mockFetch });
  await assert.rejects(() => noKeyClient.listTitles(), /GRID API key is required/);

  // Valid key succeeds and sends x-api-key header
  const client = new GridEsportsClient({ apiKey: 'test-key-only', fetchImpl: mockFetch, maxRequestsPerMinute: 2 });
  const titles = await client.listTitles();
  assert.equal(titles.length, 1);
  assert.equal(calls[0].url, GRID_ENDPOINTS.centralData);
  assert.equal(calls[0].opts.headers['x-api-key'], 'test-key-only');

  const events = await client.fetchEventsJsonl('2794812');
  assert.equal(events.parsedEvents.length, 1);

  // Third request within 60s hits Open Access rate-limit guard
  await assert.rejects(() => client.listTitles(), /rate-limit guard triggered/);

  // 401 handling
  const authClient = new GridEsportsClient({ apiKey: 'bad-key', fetchImpl: mockFetch });
  await assert.rejects(() => authClient.fetchSeriesState('999'), /authentication failed \(HTTP 401\)/);
});
