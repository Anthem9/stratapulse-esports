/**
 * StrataPulse — Pluggable Official GRID Esports GraphQL & File Download Client
 *
 * Endpoints:
 * - Central Data GraphQL (Open Access): https://api-op.grid.gg/central-data/graphql
 * - Series State GraphQL (Open Access): https://api-op.grid.gg/live-data-feed/series-state/graphql
 * - File Download REST API:             https://api.grid.gg/file-download
 *
 * Zero hardcoded secrets: callers pass their own GRID x-api-key at runtime or via GRID_API_KEY env var.
 */

import { normalizeGridSeriesState, parseGridEventsJsonl } from './schema.mjs';

export const GRID_ENDPOINTS = {
  centralData: 'https://api-op.grid.gg/central-data/graphql',
  seriesState: 'https://api-op.grid.gg/live-data-feed/series-state/graphql',
  fileDownload: 'https://api.grid.gg/file-download'
};

export const QUERY_TITLES = `
query Titles {
  titles {
    id
    name
    nameShortened
  }
}`.trim();

export const QUERY_ALL_SERIES = `
query AllSeries($titleId: ID!, $first: Int = 10) {
  allSeries(
    filter: { titleId: $titleId }
    first: $first
    orderBy: StartTimeScheduled
    orderDirection: DESC
  ) {
    totalCount
    edges {
      node {
        id
        startTimeScheduled
        tournament { id name }
        teams { baseInfo { id name } }
      }
    }
  }
}`.trim();

export const QUERY_SERIES_STATE = `
query SeriesState($seriesId: ID!) {
  seriesState(id: $seriesId) {
    id
    startedAt
    title { id name nameShortened }
    format
    games {
      id
      sequenceNumber
      clock { currentSeconds }
      map { name }
      teams {
        id
        name
        won
        kills
        netWorth
        towersDestroyed
        players {
          id
          name
          kills
          deaths
          killAssistsGiven
          unitKills
          netWorth
          character { name }
        }
      }
      segments {
        sequenceNumber
        teams { id name side won loadoutValue }
      }
    }
  }
}`.trim();

export class GridEsportsClient {
  constructor({ apiKey = '', fetchImpl = null, maxRequestsPerMinute = 20, endpoints = GRID_ENDPOINTS } = {}) {
    this.apiKey = String(apiKey || '').trim();
    this.fetchImpl = fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    this.maxRequestsPerMinute = maxRequestsPerMinute;
    this.endpoints = { ...GRID_ENDPOINTS, ...endpoints };
    this.requestTimestamps = [];
  }

  _assertReady() {
    if (!this.apiKey) {
      throw new Error('GRID API key is required for live queries. Provide x-api-key or use bundled datasets / JSON upload.');
    }
    if (!this.fetchImpl) {
      throw new Error('No fetch implementation available in this runtime.');
    }
    const now = Date.now();
    this.requestTimestamps = this.requestTimestamps.filter((ts) => now - ts < 60_000);
    if (this.requestTimestamps.length >= this.maxRequestsPerMinute) {
      throw new Error(`GRID Open Access rate-limit guard triggered (${this.maxRequestsPerMinute} req/min).`);
    }
    this.requestTimestamps.push(now);
  }

  async graphql(endpointUrl, query, variables = {}) {
    this._assertReady();
    const res = await this.fetchImpl(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey
      },
      body: JSON.stringify({ query, variables })
    });

    if (res.status === 401 || res.status === 403) {
      throw new Error(`GRID authentication failed (HTTP ${res.status}): verify your x-api-key.`);
    }
    if (res.status === 429) {
      throw new Error('GRID rate limit exceeded (HTTP 429): back off and cache series locally.');
    }
    if (!res.ok) {
      throw new Error(`GRID GraphQL request failed with HTTP ${res.status}`);
    }

    const json = await res.json();
    if (Array.isArray(json.errors) && json.errors.length > 0) {
      throw new Error(`GRID GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
    }
    return json;
  }

  async listTitles() {
    const res = await this.graphql(this.endpoints.centralData, QUERY_TITLES);
    return res.data?.titles || [];
  }

  async listRecentSeries(titleId = '3', first = 10) {
    const res = await this.graphql(this.endpoints.centralData, QUERY_ALL_SERIES, { titleId, first });
    return (res.data?.allSeries?.edges || []).map((e) => e.node);
  }

  async fetchSeriesState(seriesId) {
    const res = await this.graphql(this.endpoints.seriesState, QUERY_SERIES_STATE, { seriesId: String(seriesId) });
    return normalizeGridSeriesState(res);
  }

  async fetchEventsJsonl(seriesId) {
    this._assertReady();
    const url = `${this.endpoints.fileDownload}/events/grid/series/${encodeURIComponent(String(seriesId))}`;
    const res = await this.fetchImpl(url, {
      method: 'GET',
      headers: { 'x-api-key': this.apiKey }
    });
    if (!res.ok) {
      throw new Error(`GRID File Download failed with HTTP ${res.status}`);
    }
    const text = await res.text();
    return parseGridEventsJsonl(text);
  }
}
