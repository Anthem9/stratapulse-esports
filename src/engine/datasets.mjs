/**
 * StrataPulse — Bundled Pro-Format GRID-Compatible Esports Datasets
 *
 * All datasets mirror official GRID Esports Central Data + Series State structures
 * (League of Legends Hard Fearless Bo5 / Bo3 and VALORANT VCT Ascent).
 * Zero credentials required for instant judge evaluation; swap in live GRID data
 * anytime via the pluggable GRID GraphQL / File Download adapter.
 */

export const LOL_CHAMPION_CATALOG = {
  // Top
  Rumble:     { roles: ['Top'], damage: 'AP', tags: ['Teamfight', 'Poke', 'LanePri'], tier: 'S', counters: ['KSante', 'Sion', 'Gnar'] },
  KSante:     { roles: ['Top'], damage: 'AD', tags: ['Frontline', 'Engage', 'Peel'], tier: 'S', counters: ['Gnar', 'Jax', 'Jayce'] },
  Gnar:       { roles: ['Top'], damage: 'AD', tags: ['Engage', 'Split', 'Teamfight'], tier: 'A', counters: ['Renekton', 'Sion'] },
  Renekton:   { roles: ['Top'], damage: 'AD', tags: ['Early', 'Frontline', 'Dive'], tier: 'A', counters: ['Jax', 'Ambessa'] },
  Jax:        { roles: ['Top'], damage: 'Mixed', tags: ['Split', 'Dive', 'Scaling'], tier: 'A', counters: ['Camille', 'Gnar'] },
  Ambessa:    { roles: ['Top'], damage: 'AD', tags: ['Dive', 'Skirmish', 'Split'], tier: 'S', counters: ['Jayce', 'Rumble'] },
  Jayce:      { roles: ['Top', 'Mid'], damage: 'AD', tags: ['Poke', 'LanePri', 'Split'], tier: 'A', counters: ['KSante', 'Sion'] },
  Sion:       { roles: ['Top'], damage: 'AD', tags: ['Frontline', 'Engage', 'Scaling'], tier: 'B', counters: ['Jayce'] },
  Camille:    { roles: ['Top'], damage: 'AD', tags: ['Pick', 'Dive', 'Split'], tier: 'A', counters: ['Rumble', 'Jayce'] },
  Ornn:       { roles: ['Top'], damage: 'Mixed', tags: ['Frontline', 'Engage', 'Scaling'], tier: 'A', counters: ['Renekton'] },
  Aatrox:     { roles: ['Top'], damage: 'AD', tags: ['Skirmish', 'Frontline', 'Teamfight'], tier: 'A', counters: ['Sion', 'Ornn'] },
  Gragas:     { roles: ['Top', 'Jungle'], damage: 'AP', tags: ['Peel', 'Engage', 'Frontline'], tier: 'A', counters: ['Jax', 'Ambessa', 'Renekton'] },
  Kennen:     { roles: ['Top'], damage: 'AP', tags: ['Teamfight', 'Engage', 'LanePri'], tier: 'B', counters: ['Renekton', 'Gnar'] },
  Mordekaiser:{ roles: ['Top'], damage: 'AP', tags: ['Frontline', 'Skirmish', 'AntiDive'], tier: 'B', counters: ['KSante', 'Ornn'] },

  // Jungle
  Vi:         { roles: ['Jungle'], damage: 'AD', tags: ['Engage', 'Pick', 'Dive'], tier: 'S', counters: ['Viego', 'Zyra', 'Kindred'] },
  Skarner:    { roles: ['Jungle'], damage: 'AD', tags: ['Frontline', 'Engage', 'Peel'], tier: 'S', counters: ['Viego', 'XinZhao'] },
  Sejuani:    { roles: ['Jungle'], damage: 'AP', tags: ['Frontline', 'Engage', 'Peel'], tier: 'A', counters: ['Wukong', 'Viego'] },
  Maokai:     { roles: ['Jungle', 'Support'], damage: 'AP', tags: ['Engage', 'Vision', 'Peel'], tier: 'A', counters: ['Zyra', 'Lillia'] },
  Viego:      { roles: ['Jungle'], damage: 'AD', tags: ['Skirmish', 'Carry', 'Reset'], tier: 'S', counters: ['Sejuani', 'Maokai'] },
  XinZhao:    { roles: ['Jungle'], damage: 'AD', tags: ['Early', 'Dive', 'Frontline'], tier: 'A', counters: ['Zyra', 'Lillia'] },
  Wukong:     { roles: ['Jungle'], damage: 'AD', tags: ['Engage', 'Dive', 'Teamfight'], tier: 'A', counters: ['Vi', 'XinZhao'] },
  Zyra:       { roles: ['Jungle'], damage: 'AP', tags: ['Poke', 'Objective', 'Zone'], tier: 'A', counters: ['Skarner', 'Sejuani'] },
  Lillia:     { roles: ['Jungle'], damage: 'AP', tags: ['Scaling', 'Teamfight', 'Zone'], tier: 'A', counters: ['Skarner', 'Maokai'] },
  Nocturne:   { roles: ['Jungle'], damage: 'AD', tags: ['Pick', 'Dive', 'SideControl'], tier: 'A', counters: ['Orianna', 'Azir'] },
  LeeSin:     { roles: ['Jungle'], damage: 'AD', tags: ['Early', 'Pick', 'Skirmish'], tier: 'A', counters: ['Lillia', 'Zyra'] },
  JarvanIV:   { roles: ['Jungle'], damage: 'AD', tags: ['Engage', 'Frontline', 'Dive'], tier: 'A', counters: ['Jhin', 'Viktor'] },
  Nidalee:    { roles: ['Jungle'], damage: 'AP', tags: ['Early', 'Poke', 'Skirmish'], tier: 'A', counters: ['Sejuani', 'Maokai'] },
  Ivern:      { roles: ['Jungle'], damage: 'AP', tags: ['Peel', 'Scaling', 'Vision'], tier: 'B', counters: ['Vi', 'Nocturne'] },

  // Mid
  Azir:       { roles: ['Mid'], damage: 'AP', tags: ['Scaling', 'Teamfight', 'Engage'], tier: 'S', counters: ['Orianna', 'Taliyah'] },
  Orianna:    { roles: ['Mid'], damage: 'AP', tags: ['Teamfight', 'Zone', 'LanePri'], tier: 'S', counters: ['Sylas', 'Ahri'] },
  Taliyah:    { roles: ['Mid'], damage: 'AP', tags: ['Roam', 'Zone', 'AntiDash'], tier: 'S', counters: ['Sylas', 'Akali', 'Vi'] },
  Ahri:       { roles: ['Mid'], damage: 'AP', tags: ['Pick', 'Roam', 'Skirmish'], tier: 'A', counters: ['Orianna', 'Viktor'] },
  Sylas:      { roles: ['Mid'], damage: 'AP', tags: ['Skirmish', 'Dive', 'Teamfight'], tier: 'A', counters: ['Maokai', 'Alistar', 'Gnar'] },
  Yone:       { roles: ['Mid', 'Top'], damage: 'Mixed', tags: ['Dive', 'Scaling', 'Split'], tier: 'S', counters: ['Orianna', 'Viktor', 'Corki'] },
  Corki:      { roles: ['Mid', 'Bot'], damage: 'Mixed', tags: ['Poke', 'LanePri', 'Scaling'], tier: 'A', counters: ['Azir'] },
  Viktor:     { roles: ['Mid'], damage: 'AP', tags: ['Scaling', 'Zone', 'Teamfight'], tier: 'A', counters: ['Taliyah', 'Ahri'] },
  Aurora:     { roles: ['Mid', 'Top'], damage: 'AP', tags: ['Teamfight', 'Skirmish', 'Pick'], tier: 'S', counters: ['Azir', 'Orianna'] },
  Akali:      { roles: ['Mid'], damage: 'AP', tags: ['Dive', 'Pick', 'Skirmish'], tier: 'A', counters: ['Orianna', 'Corki'] },
  Syndra:     { roles: ['Mid'], damage: 'AP', tags: ['Pick', 'LanePri', 'Zone'], tier: 'A', counters: ['Azir', 'Aurora'] },
  Hwei:       { roles: ['Mid'], damage: 'AP', tags: ['Zone', 'Poke', 'Teamfight'], tier: 'A', counters: ['Viktor', 'Orianna'] },
  Galio:      { roles: ['Mid', 'Support'], damage: 'AP', tags: ['Frontline', 'Engage', 'AntiDive'], tier: 'A', counters: ['Akali', 'Sylas', 'Aurora'] },
  LeBlanc:    { roles: ['Mid'], damage: 'AP', tags: ['Pick', 'Early', 'Roam'], tier: 'A', counters: ['Viktor', 'Hwei'] },

  // Bot
  Kalista:    { roles: ['Bot'], damage: 'AD', tags: ['Early', 'Objective', 'LanePri'], tier: 'S', counters: ['Varus', 'Jhin'] },
  Varus:      { roles: ['Bot'], damage: 'Mixed', tags: ['Poke', 'LanePri', 'Pick'], tier: 'S', counters: ['Kaisa', 'Ezreal'] },
  Kaisa:      { roles: ['Bot'], damage: 'Mixed', tags: ['Dive', 'Scaling', 'Skirmish'], tier: 'S', counters: ['Ezreal', 'Jhin'] },
  Ezreal:     { roles: ['Bot'], damage: 'AD', tags: ['Poke', 'Safe', 'Skirmish'], tier: 'A', counters: ['Varus', 'Ashe'] },
  Ashe:       { roles: ['Bot'], damage: 'AD', tags: ['Engage', 'Pick', 'LanePri'], tier: 'A', counters: ['Kaisa', 'Xayah'] },
  Xayah:      { roles: ['Bot'], damage: 'AD', tags: ['AntiDive', 'Scaling', 'Teamfight'], tier: 'A', counters: ['Vi', 'Nocturne', 'Kaisa'] },
  Jhin:       { roles: ['Bot'], damage: 'AD', tags: ['Pick', 'LanePri', 'Zone'], tier: 'A', counters: ['Ezreal'] },
  Jinx:       { roles: ['Bot'], damage: 'AD', tags: ['Scaling', 'Reset', 'Teamfight'], tier: 'A', counters: ['Varus', 'Ashe'] },
  Zeri:       { roles: ['Bot'], damage: 'AD', tags: ['Scaling', 'Teamfight', 'Skirmish'], tier: 'A', counters: ['Jhin', 'Ashe'] },
  MissFortune:{ roles: ['Bot'], damage: 'AD', tags: ['Teamfight', 'LanePri', 'Zone'], tier: 'A', counters: ['Kaisa'] },
  Caitlyn:    { roles: ['Bot'], damage: 'AD', tags: ['LanePri', 'Poke', 'Zone'], tier: 'A', counters: ['Kaisa', 'Xayah'] },
  Lucian:     { roles: ['Bot'], damage: 'AD', tags: ['Early', 'LanePri', 'Skirmish'], tier: 'A', counters: ['Ezreal', 'Jinx'] },
  Sivir:      { roles: ['Bot'], damage: 'AD', tags: ['Scaling', 'Teamfight', 'Safe'], tier: 'B', counters: ['Ashe', 'Jhin'] },
  Smolder:    { roles: ['Bot', 'Mid'], damage: 'Mixed', tags: ['Scaling', 'Poke', 'Zone'], tier: 'A', counters: ['Zeri', 'Jinx'] },

  // Support
  Rell:       { roles: ['Support'], damage: 'AP', tags: ['Engage', 'Frontline', 'Teamfight'], tier: 'S', counters: ['Nautilus', 'Leona'] },
  Alistar:    { roles: ['Support'], damage: 'AP', tags: ['Engage', 'Peel', 'Frontline'], tier: 'S', counters: ['Rell', 'Leona', 'Vi'] },
  Nautilus:   { roles: ['Support'], damage: 'AP', tags: ['Pick', 'Engage', 'Frontline'], tier: 'A', counters: ['Renata', 'Lulu'] },
  Rakan:      { roles: ['Support'], damage: 'AP', tags: ['Engage', 'Dive', 'Peel'], tier: 'S', counters: ['Nautilus', 'Ashe'] },
  Renata:     { roles: ['Support'], damage: 'AP', tags: ['Peel', 'AntiDive', 'Teamfight'], tier: 'A', counters: ['Rell', 'Vi', 'Wukong'] },
  Poppy:      { roles: ['Support', 'Jungle'], damage: 'AD', tags: ['AntiDash', 'Peel', 'Pick'], tier: 'S', counters: ['Rell', 'Rakan', 'Vi', 'Yone', 'Ambessa'] },
  Leona:      { roles: ['Support'], damage: 'AP', tags: ['Engage', 'Frontline', 'Pick'], tier: 'A', counters: ['Renata', 'Braum'] },
  Braum:      { roles: ['Support'], damage: 'AP', tags: ['Peel', 'AntiDive', 'Frontline'], tier: 'A', counters: ['Rell', 'Ornn', 'MissFortune'] },
  Lulu:       { roles: ['Support'], damage: 'AP', tags: ['Peel', 'Scaling', 'LanePri'], tier: 'A', counters: ['Vi', 'Nocturne'] },
  Neeko:      { roles: ['Support', 'Mid'], damage: 'AP', tags: ['Engage', 'LanePri', 'Teamfight'], tier: 'A', counters: ['Braum', 'Renata'] },
  TahmKench:  { roles: ['Support'], damage: 'AP', tags: ['Peel', 'Frontline', 'Safe'], tier: 'A', counters: ['Vi', 'Nautilus', 'Leona'] },
  Bard:       { roles: ['Support'], damage: 'AP', tags: ['Roam', 'Pick', 'Zone'], tier: 'A', counters: ['Braum', 'TahmKench'] },
  Karma:      { roles: ['Support', 'Mid'], damage: 'AP', tags: ['LanePri', 'Poke', 'Peel'], tier: 'A', counters: ['Alistar', 'Braum'] },
  Thresh:     { roles: ['Support'], damage: 'AP', tags: ['Pick', 'Peel', 'Engage'], tier: 'A', counters: ['Leona', 'Rell'] }
};

function buildLolTimeline(framesSpec) {
  return framesSpec.map((f) => ({
    minute: f[0],
    blueGold: f[1],
    redGold: f[2],
    blueXp: f[3],
    redXp: f[4],
    blueKills: f[5],
    redKills: f[6],
    blueTowers: f[7],
    redTowers: f[8],
    blueDragons: f[9],
    redDragons: f[10],
    blueVoidgrubs: f[11],
    redVoidgrubs: f[12],
    blueBarons: f[13],
    redBarons: f[14],
    blueVision: f[15],
    redVision: f[16],
    blueUnspentGold: f[17],
    redUnspentGold: f[18],
    blueBaronActive: Boolean(f[19]),
    redBaronActive: Boolean(f[20]),
    blueElderActive: Boolean(f[21]),
    redElderActive: Boolean(f[22]),
    atakhanOwner: f[23], // null | 'blue' | 'red'
    blueSoul: Boolean(f[24]),
    redSoul: Boolean(f[25]),
    event: f[26] || null
  }));
}

export const BUNDLED_SERIES = [
  {
    id: 'c9-tl-lta-bo5-fearless',
    gridSeriesId: '2794812',
    title: 'lol',
    tournament: 'LTA North Split Championship 2026',
    patch: '26.1',
    format: 'Bo5',
    draftMode: 'hard-fearless',
    dateUtc: '2026-11-18T21:00:00Z',
    label: 'Cloud9 vs Team Liquid — LTA Bo5 (Hard Fearless, Game 3 Telemetry + Game 4 Draft)',
    blueTeam: {
      id: 'c9-lol',
      name: 'Cloud9',
      tag: 'C9',
      score: 2,
      roster: [
        { name: 'Thanatos', role: 'Top', pool: ['Ambessa', 'Rumble', 'KSante', 'Gnar', 'Jax', 'Jayce', 'Camille'] },
        { name: 'Blaber',   role: 'Jungle', pool: ['Vi', 'Viego', 'Wukong', 'Skarner', 'XinZhao', 'Nocturne', 'Sejuani'] },
        { name: 'Loki',     role: 'Mid', pool: ['Azir', 'Yone', 'Aurora', 'Sylas', 'Orianna', 'Ahri', 'Akali'] },
        { name: 'Zven',     role: 'Bot', pool: ['Kalista', 'Varus', 'Kaisa', 'Xayah', 'Ashe', 'Ezreal', 'Jinx'] },
        { name: 'Vulcan',   role: 'Support', pool: ['Rell', 'Alistar', 'Rakan', 'Poppy', 'Nautilus', 'Leona', 'Braum'] }
      ]
    },
    redTeam: {
      id: 'tl-lol',
      name: 'Team Liquid',
      tag: 'TL',
      score: 1,
      roster: [
        { name: 'Impact', role: 'Top', pool: ['KSante', 'Renekton', 'Ornn', 'Gnar', 'Sion', 'Rumble'] },
        { name: 'UmTi',   role: 'Jungle', pool: ['Sejuani', 'Maokai', 'Skarner', 'Vi', 'XinZhao'] },
        { name: 'APA',    role: 'Mid', pool: ['Taliyah', 'Corki', 'Viktor', 'Aurora', 'Orianna', 'Azir'] },
        { name: 'Yeon',   role: 'Bot', pool: ['Varus', 'Kalista', 'Kaisa', 'Ezreal', 'Jhin', 'Zeri'] },
        { name: 'CoreJJ', role: 'Support', pool: ['Rell', 'Renata', 'Nautilus', 'Rakan', 'Poppy', 'Alistar', 'Lulu'] }
      ]
    },
    fearlessHistory: [
      {
        gameNumber: 1,
        winner: 'blue',
        durationMin: 31,
        bluePicks: [
          { role: 'Top', champion: 'Rumble' },
          { role: 'Jungle', champion: 'Vi' },
          { role: 'Mid', champion: 'Aurora' },
          { role: 'Bot', champion: 'Kalista' },
          { role: 'Support', champion: 'Rell' }
        ],
        redPicks: [
          { role: 'Top', champion: 'KSante' },
          { role: 'Jungle', champion: 'Sejuani' },
          { role: 'Mid', champion: 'Taliyah' },
          { role: 'Bot', champion: 'Varus' },
          { role: 'Support', champion: 'Renata' }
        ]
      },
      {
        gameNumber: 2,
        winner: 'red',
        durationMin: 36,
        bluePicks: [
          { role: 'Top', champion: 'Gnar' },
          { role: 'Jungle', champion: 'Skarner' },
          { role: 'Mid', champion: 'Orianna' },
          { role: 'Bot', champion: 'Kaisa' },
          { role: 'Support', champion: 'Nautilus' }
        ],
        redPicks: [
          { role: 'Top', champion: 'Renekton' },
          { role: 'Jungle', champion: 'Maokai' },
          { role: 'Mid', champion: 'Corki' },
          { role: 'Bot', champion: 'Ezreal' },
          { role: 'Support', champion: 'Rakan' }
        ]
      },
      {
        gameNumber: 3,
        winner: 'blue',
        durationMin: 34,
        bluePicks: [
          { role: 'Top', champion: 'Ambessa' },
          { role: 'Jungle', champion: 'Viego' },
          { role: 'Mid', champion: 'Azir' },
          { role: 'Bot', champion: 'Xayah' },
          { role: 'Support', champion: 'Alistar' }
        ],
        redPicks: [
          { role: 'Top', champion: 'Ornn' },
          { role: 'Jungle', champion: 'XinZhao' },
          { role: 'Mid', champion: 'Viktor' },
          { role: 'Bot', champion: 'Jhin' },
          { role: 'Support', champion: 'Poppy' }
        ]
      }
    ],
    featuredGameNumber: 3,
    timeline: buildLolTimeline([
      // min, bG,    rG,    bXp,   rXp,   bK, rK, bT, rT, bD, rD, bG, rG, bB, rB, bV,  rV,  bUn,  rUn,  bBA, rBA, bEA, rEA, atk,   bS, rS, event
      [0,  2500,  2500,  0,     0,     0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,   0,   0,    0,    0,   0,   0,   0,   null,  0,  0, null],
      [2,  3410,  3390,  2450,  2420,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  6,   5,   320,  310,  0,   0,   0,   0,   null,  0,  0, null],
      [4,  5820,  5540,  6300,  6050,  1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  14,  12,  680,  540,  0,   0,   0,   0,   null,  0,  0, { type: 'FIRST_BLOOD', team: 'blue', x: 340, y: 270, label: 'Blaber invades topside; First Blood on UmTi' }],
      [6,  9280,  8920,  11200, 10850, 1,  0,  0,  0,  0,  0,  3,  0,  0,  0,  24,  21,  940,  820,  0,   0,   0,   0,   null,  0,  0, { type: 'VOIDGRUBS', team: 'blue', x: 345, y: 315, label: 'C9 secures 3 Voidgrubs uncontested' }],
      [8,  12890, 12610, 16100, 15900, 2,  1,  0,  0,  0,  1,  3,  0,  0,  0,  35,  33,  1120, 960,  0,   0,   0,   0,   null,  0,  0, { type: 'DRAGON', team: 'red', x: 675, y: 695, label: 'TL trades Infernal Drake #1 on bot priority' }],
      [10, 16920, 16350, 21400, 20700, 3,  1,  0,  0,  0,  1,  3,  0,  0,  0,  47,  44,  1450, 1180, 0,   0,   0,   0,   null,  0,  0, null],
      [12, 21240, 20180, 26900, 25800, 4,  1,  1,  0,  0,  1,  5,  1,  0,  0,  61,  55,  1620, 1210, 0,   0,   0,   0,   null,  0,  0, { type: 'TOWER', team: 'blue', x: 165, y: 210, label: 'Thanatos Ambessa takes Top T1 with 5 Grubs' }],
      [14, 25680, 24310, 32600, 31100, 5,  2,  1,  0,  1,  1,  5,  1,  0,  0,  76,  70,  1880, 1340, 0,   0,   0,   0,   null,  0,  0, { type: 'DRAGON', team: 'blue', x: 675, y: 695, label: 'C9 wins river skirmish and secures Ocean Drake' }],
      [16, 30420, 28690, 38200, 36600, 6,  2,  2,  1,  1,  1,  5,  1,  0,  0,  94,  86,  2140, 1490, 0,   0,   0,   0,   null,  0,  0, { type: 'TOWER', team: 'blue', x: 485, y: 495, label: 'Rift Herald cracks Mid T1 for C9' }],
      [18, 34910, 33280, 43900, 42400, 6,  3,  2,  1,  1,  1,  5,  1,  0,  0,  112, 108, 2980, 1620, 0,   0,   0,   0,   null,  0,  0, null],
      [20, 39150, 38120, 49500, 48700, 7,  5,  3,  1,  2,  1,  5,  1,  0,  0,  126, 134, 4120, 1750, 0,   0,   0,   0,   null,  0,  0, { type: 'SKIRMISH', team: 'red', x: 640, y: 660, label: 'TL picks Zven & Vulcan on late recall (4.1k C9 unspent gold)' }],
      [22, 42480, 43920, 54400, 55900, 7,  8,  3,  2,  2,  1,  5,  1,  0,  0,  136, 161, 3850, 1890, 0,   0,   0,   0,   'red', 0,  0, { type: 'ATAKHAN', team: 'red', x: 255, y: 240, label: 'TL wins topside vision trap and claims Atakhan' }],
      [24, 45820, 49740, 59100, 62300, 8,  11, 3,  4,  2,  2,  5,  1,  0,  1,  148, 192, 2410, 1640, 0,   1,   0,   0,   'red', 0,  0, { type: 'BARON', team: 'red', x: 335, y: 310, label: 'TL flips Baron Nashor during C9 vision collapse' }],
      [26, 49210, 54320, 63800, 67800, 8,  12, 3,  6,  2,  2,  5,  1,  0,  1,  169, 214, 1520, 2180, 0,   1,   0,   0,   'red', 0,  0, { type: 'TOWER', team: 'red', x: 380, y: 620, label: 'TL Baron siege takes Mid T2 and Bot T2' }],
      [28, 53650, 56980, 69400, 71800, 11, 13, 4,  6,  3,  2,  5,  1,  0,  1,  196, 224, 1390, 2890, 0,   0,   0,   0,   'red', 0,  0, { type: 'DRAGON', team: 'blue', x: 675, y: 695, label: 'Loki Azir 3-man Shurima Shuffle secures C9 Soul Point' }],
      [30, 58420, 59490, 74900, 75600, 13, 13, 6,  6,  3,  2,  5,  1,  0,  1,  228, 236, 1480, 2420, 0,   0,   0,   0,   'red', 0,  0, { type: 'TOWER', team: 'blue', x: 740, y: 320, label: 'C9 side-lane tempo recovers Top & Mid T2' }],
      [32, 64180, 61920, 81200, 79100, 16, 14, 7,  6,  3,  2,  5,  1,  1,  1,  255, 248, 1320, 1980, 1,   0,   0,   0,   'red', 0,  0, { type: 'BARON', team: 'blue', x: 335, y: 310, label: 'C9 wins clean 5v5 at river and locks Baron Nashor' }],
      [34, 70450, 63610, 87600, 82300, 20, 15, 10, 6,  4,  2,  5,  1,  1,  1,  279, 256, 1120, 1740, 1,   0,   0,   0,   'red', 1,  0, { type: 'NEXUS', team: 'blue', x: 875, y: 125, label: 'C9 closes Cloud Soul + Baron double siege into Nexus' }]
    ]),
    spatialTelemetry: {
      mapWidth: 1000,
      mapHeight: 1000,
      wards: [
        { minute: 12, team: 'blue', x: 365, y: 345, type: 'control' },
        { minute: 14, team: 'blue', x: 630, y: 660, type: 'stealth' },
        { minute: 20, team: 'red',  x: 610, y: 615, type: 'control' },
        { minute: 22, team: 'red',  x: 295, y: 270, type: 'control' },
        { minute: 23, team: 'red',  x: 370, y: 330, type: 'stealth' },
        { minute: 24, team: 'red',  x: 315, y: 350, type: 'control' },
        { minute: 28, team: 'blue', x: 645, y: 655, type: 'control' },
        { minute: 31, team: 'blue', x: 355, y: 340, type: 'control' },
        { minute: 32, team: 'blue', x: 405, y: 300, type: 'stealth' }
      ],
      playerStats: [
        { name: 'Thanatos', team: 'blue', role: 'Top',     champion: 'Ambessa', kills: 5, deaths: 2, assists: 7,  cs: 296, gold: 15120, dmgShare: 0.24, vision: 38, gd15: 640 },
        { name: 'Blaber',   team: 'blue', role: 'Jungle',  champion: 'Viego',   kills: 6, deaths: 4, assists: 8,  cs: 231, gold: 13840, dmgShare: 0.19, vision: 56, gd15: 510 },
        { name: 'Loki',     team: 'blue', role: 'Mid',     champion: 'Azir',    kills: 5, deaths: 2, assists: 9,  cs: 334, gold: 16480, dmgShare: 0.31, vision: 44, gd15: 380 },
        { name: 'Zven',     team: 'blue', role: 'Bot',     champion: 'Xayah',   kills: 4, deaths: 3, assists: 10, cs: 328, gold: 15990, dmgShare: 0.21, vision: 41, gd15: 190 },
        { name: 'Vulcan',   team: 'blue', role: 'Support', champion: 'Alistar', kills: 0, deaths: 4, assists: 16, cs: 36,  gold: 9020,  dmgShare: 0.05, vision: 100, gd15: 10 },
        { name: 'Impact',   team: 'red',  role: 'Top',     champion: 'Ornn',    kills: 1, deaths: 4, assists: 9,  cs: 254, gold: 12050, dmgShare: 0.13, vision: 42, gd15: -640 },
        { name: 'UmTi',     team: 'red',  role: 'Jungle',  champion: 'XinZhao', kills: 3, deaths: 5, assists: 8,  cs: 198, gold: 11220, dmgShare: 0.14, vision: 61, gd15: -510 },
        { name: 'APA',      team: 'red',  role: 'Mid',     champion: 'Viktor',  kills: 5, deaths: 3, assists: 6,  cs: 319, gold: 15380, dmgShare: 0.34, vision: 39, gd15: -380 },
        { name: 'Yeon',     team: 'red',  role: 'Bot',     champion: 'Jhin',    kills: 5, deaths: 4, assists: 7,  cs: 312, gold: 15110, dmgShare: 0.29, vision: 37, gd15: -190 },
        { name: 'CoreJJ',   team: 'red',  role: 'Support', champion: 'Poppy',   kills: 1, deaths: 4, assists: 11, cs: 42,  gold: 9850,  dmgShare: 0.10, vision: 77, gd15: -10 }
      ]
    }
  },
  {
    id: 'c9-fly-bo3-macro',
    gridSeriesId: '2794609',
    title: 'lol',
    tournament: 'LTA North Regular Season 2026',
    patch: '26.1',
    format: 'Bo3',
    draftMode: 'hard-fearless',
    dateUtc: '2026-11-09T22:30:00Z',
    label: 'Cloud9 vs FlyQuest — LTA Bo3 (Hard Fearless, Game 2 Fast-Tempo Macro)',
    blueTeam: {
      id: 'c9-lol',
      name: 'Cloud9',
      tag: 'C9',
      score: 1,
      roster: [
        { name: 'Thanatos', role: 'Top', pool: ['Ambessa', 'Rumble', 'KSante', 'Gnar', 'Jax', 'Jayce'] },
        { name: 'Blaber',   role: 'Jungle', pool: ['Vi', 'Viego', 'Wukong', 'Skarner', 'XinZhao', 'Nocturne'] },
        { name: 'Loki',     role: 'Mid', pool: ['Azir', 'Yone', 'Aurora', 'Sylas', 'Orianna', 'Ahri'] },
        { name: 'Zven',     role: 'Bot', pool: ['Kalista', 'Varus', 'Kaisa', 'Xayah', 'Ashe', 'Ezreal'] },
        { name: 'Vulcan',   role: 'Support', pool: ['Rell', 'Alistar', 'Rakan', 'Poppy', 'Nautilus', 'Leona'] }
      ]
    },
    redTeam: {
      id: 'fly-lol',
      name: 'FlyQuest',
      tag: 'FLY',
      score: 1,
      roster: [
        { name: 'Bwipo',    role: 'Top', pool: ['Renekton', 'Gnar', 'Sion', 'Ambessa', 'Jax', 'Ornn'] },
        { name: 'Inspired', role: 'Jungle', pool: ['Zyra', 'Lillia', 'Skarner', 'Viego', 'Sejuani', 'Maokai'] },
        { name: 'Quad',     role: 'Mid', pool: ['Orianna', 'Viktor', 'Azir', 'Taliyah', 'Aurora'] },
        { name: 'Massu',    role: 'Bot', pool: ['Kaisa', 'Varus', 'Zeri', 'Jinx', 'Ezreal'] },
        { name: 'Busio',    role: 'Support', pool: ['Rakan', 'Renata', 'Braum', 'Nautilus', 'Lulu', 'Neeko'] }
      ]
    },
    fearlessHistory: [
      {
        gameNumber: 1,
        winner: 'red',
        durationMin: 33,
        bluePicks: [
          { role: 'Top', champion: 'Gnar' },
          { role: 'Jungle', champion: 'Vi' },
          { role: 'Mid', champion: 'Orianna' },
          { role: 'Bot', champion: 'Varus' },
          { role: 'Support', champion: 'Nautilus' }
        ],
        redPicks: [
          { role: 'Top', champion: 'Renekton' },
          { role: 'Jungle', champion: 'Zyra' },
          { role: 'Mid', champion: 'Azir' },
          { role: 'Bot', champion: 'Kaisa' },
          { role: 'Support', champion: 'Rakan' }
        ]
      }
    ],
    featuredGameNumber: 2,
    timeline: buildLolTimeline([
      [0,  2500,  2500,  0,     0,     0,  0,  0, 0, 0, 0, 0, 0, 0, 0, 0,   0,   0,    0,    0, 0, 0, 0, null,   0, 0, null],
      [4,  5950,  5620,  6450,  6150,  1,  0,  0, 0, 0, 0, 0, 0, 0, 0, 15,  13,  520,  490,  0, 0, 0, 0, null,   0, 0, { type: 'FIRST_BLOOD', team: 'blue', x: 740, y: 760, label: 'C9 3-man bot dive nets First Blood on Massu' }],
      [8,  13450, 12180, 16800, 15600, 3,  0,  0, 0, 1, 0, 3, 0, 0, 0, 38,  30,  980,  1120, 0, 0, 0, 0, null,   0, 0, { type: 'DRAGON', team: 'blue', x: 675, y: 695, label: 'C9 stacks 3 Voidgrubs + Hextech Drake #1' }],
      [12, 22480, 19620, 27900, 25100, 6,  1,  1, 0, 1, 0, 6, 0, 0, 0, 68,  52,  1310, 1480, 0, 0, 0, 0, null,   0, 0, { type: 'TOWER', team: 'blue', x: 805, y: 830, label: 'Zven Kalista + Vulcan Rell secure First Brick bot' }],
      [16, 32300, 27420, 39800, 35200, 9,  2,  3, 0, 2, 0, 6, 0, 0, 0, 104, 79,  1650, 1820, 0, 0, 0, 0, null,   0, 0, { type: 'TOWER', team: 'blue', x: 485, y: 495, label: 'C9 Herald opens Mid T1 + T2' }],
      [20, 42910, 35800, 52100, 46400, 12, 3,  5, 1, 3, 0, 6, 0, 0, 0, 145, 108, 1540, 2240, 0, 0, 0, 0, 'blue', 0, 0, { type: 'ATAKHAN', team: 'blue', x: 760, y: 740, label: 'C9 locks Atakhan + Soul Point cleanly' }],
      [24, 53840, 43900, 64800, 56700, 16, 4,  7, 1, 3, 0, 6, 0, 1, 0, 188, 134, 1410, 1960, 1, 0, 0, 0, 'blue', 0, 0, { type: 'BARON', team: 'blue', x: 335, y: 310, label: 'C9 clean 24-min Baron powerplay' }],
      [28, 63920, 49400, 76100, 64200, 21, 5,  10, 1, 4, 0, 6, 0, 1, 0, 224, 152, 1180, 1620, 1, 0, 0, 0, 'blue', 1, 0, { type: 'NEXUS', team: 'blue', x: 875, y: 125, label: 'C9 closes 28-minute clinical macro victory' }]
    ]),
    spatialTelemetry: {
      mapWidth: 1000,
      mapHeight: 1000,
      wards: [
        { minute: 8,  team: 'blue', x: 640, y: 660, type: 'control' },
        { minute: 12, team: 'blue', x: 720, y: 710, type: 'control' },
        { minute: 16, team: 'blue', x: 520, y: 455, type: 'stealth' },
        { minute: 20, team: 'blue', x: 720, y: 700, type: 'control' },
        { minute: 24, team: 'blue', x: 375, y: 345, type: 'control' }
      ],
      playerStats: [
        { name: 'Thanatos', team: 'blue', role: 'Top',     champion: 'Rumble',  kills: 4, deaths: 1, assists: 11, cs: 248, gold: 13420, dmgShare: 0.29, vision: 34, gd15: 920 },
        { name: 'Blaber',   team: 'blue', role: 'Jungle',  champion: 'Wukong',  kills: 5, deaths: 1, assists: 12, cs: 202, gold: 12880, dmgShare: 0.19, vision: 48, gd15: 1140 },
        { name: 'Loki',     team: 'blue', role: 'Mid',     champion: 'Yone',    kills: 6, deaths: 1, assists: 8,  cs: 279, gold: 14950, dmgShare: 0.25, vision: 38, gd15: 880 },
        { name: 'Zven',     team: 'blue', role: 'Bot',     champion: 'Kalista', kills: 5, deaths: 1, assists: 10, cs: 266, gold: 14110, dmgShare: 0.21, vision: 32, gd15: 1260 },
        { name: 'Vulcan',   team: 'blue', role: 'Support', champion: 'Rell',    kills: 1, deaths: 1, assists: 17, cs: 34,  gold: 8560,  dmgShare: 0.06, vision: 72, gd15: 310 },
        { name: 'Bwipo',    team: 'red',  role: 'Top',     champion: 'Sion',    kills: 1, deaths: 4, assists: 3,  cs: 214, gold: 9850,  dmgShare: 0.16, vision: 31, gd15: -920 },
        { name: 'Inspired', role: 'Jungle', team: 'red',   champion: 'Lillia',  kills: 1, deaths: 4, assists: 3,  cs: 186, gold: 9410,  dmgShare: 0.22, vision: 44, gd15: -1140 },
        { name: 'Quad',     team: 'red',  role: 'Mid',     champion: 'Viktor',  kills: 2, deaths: 4, assists: 2,  cs: 249, gold: 11480, dmgShare: 0.31, vision: 29, gd15: -880 },
        { name: 'Massu',    team: 'red',  role: 'Bot',     champion: 'Zeri',    kills: 1, deaths: 5, assists: 2,  cs: 232, gold: 11020, dmgShare: 0.24, vision: 24, gd15: -1260 },
        { name: 'Busio',    team: 'red',  role: 'Support', champion: 'Braum',   kills: 0, deaths: 4, assists: 4,  cs: 31,  gold: 7640,  dmgShare: 0.07, vision: 58, gd15: -310 }
      ]
    }
  },
  {
    id: 'c9-sen-vct-ascent',
    gridSeriesId: '2810445',
    title: 'valorant',
    tournament: 'VCT Americas Kickoff 2026',
    patch: '10.02',
    format: 'Bo3',
    mapName: 'Ascent',
    dateUtc: '2026-12-04T23:00:00Z',
    label: 'Cloud9 vs Sentinels — VCT Ascent (Tactical Economy, Utility & Operator Profiler)',
    blueTeam: {
      id: 'c9-val',
      name: 'Cloud9',
      tag: 'C9',
      score: 13,
      roster: [
        { name: 'OXY',    role: 'Duelist',    agent: 'Jett' },
        { name: 'Xeppaa', role: 'Initiator',  agent: 'KAY/O' },
        { name: 'v1c',    role: 'Controller', agent: 'Omen' },
        { name: 'mitch',  role: 'Initiator',  agent: 'Sova' },
        { name: 'neT',    role: 'Sentinel',   agent: 'Killjoy' }
      ]
    },
    redTeam: {
      id: 'sen-val',
      name: 'Sentinels',
      tag: 'SEN',
      score: 11,
      roster: [
        { name: 'zekken', role: 'Duelist',    agent: 'Jett' },
        { name: 'N4RRATE',role: 'Initiator',  agent: 'Sova' },
        { name: 'bang',   role: 'Controller', agent: 'Omen' },
        { name: 'Zellsis',role: 'Initiator',  agent: 'KAY/O' },
        { name: 'johnqt', role: 'Sentinel',   agent: 'Killjoy' }
      ]
    },
    rounds: [
      { round: 1,  blueSide: 'DEF', winner: 'blue', blueLoadout: 3900,  redLoadout: 3800,  buyTypeBlue: 'Pistol',   buyTypeRed: 'Pistol',   firstBloodTeam: 'blue', firstBloodPlayer: 'OXY',    weapon: 'Ghost',    site: 'A', plant: true,  postPlantWin: false, opAngle: null,        x: 265, y: 315, utility: [{ team: 'blue', agent: 'Sova', ability: 'Recon Bolt', x: 255, y: 420 }] },
      { round: 2,  blueSide: 'DEF', winner: 'blue', blueLoadout: 14200, redLoadout: 4800,  buyTypeBlue: 'Anti-Eco', buyTypeRed: 'Eco',      firstBloodTeam: 'blue', firstBloodPlayer: 'Xeppaa', weapon: 'Spectre',  site: 'B', plant: false, postPlantWin: false, opAngle: null,        x: 745, y: 340, utility: [{ team: 'blue', agent: 'Omen', ability: 'Dark Cover', x: 710, y: 430 }] },
      { round: 3,  blueSide: 'DEF', winner: 'red',  blueLoadout: 15800, redLoadout: 21400, buyTypeBlue: 'Bonus',    buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'zekken', weapon: 'Vandal',   site: 'A', plant: true,  postPlantWin: true,  opAngle: null,        x: 235, y: 280, utility: [{ team: 'red',  agent: 'Omen', ability: 'Dark Cover', x: 295, y: 250 }] },
      { round: 4,  blueSide: 'DEF', winner: 'blue', blueLoadout: 22100, redLoadout: 20900, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'OXY',    weapon: 'Operator', site: 'A', plant: false, postPlantWin: false, opAngle: 'A-Main',    x: 255, y: 410, utility: [{ team: 'blue', agent: 'KAY/O', ability: 'ZERO/point', x: 250, y: 460 }] },
      { round: 5,  blueSide: 'DEF', winner: 'red',  blueLoadout: 21500, redLoadout: 11200, buyTypeBlue: 'Full Buy', buyTypeRed: 'Force',    firstBloodTeam: 'red',  firstBloodPlayer: 'N4RRATE',weapon: 'Sheriff',  site: 'B', plant: true,  postPlantWin: true,  opAngle: 'A-Main',    x: 770, y: 295, utility: [{ team: 'red',  agent: 'Sova', ability: 'Recon Bolt', x: 745, y: 270 }] },
      { round: 6,  blueSide: 'DEF', winner: 'red',  blueLoadout: 9400,  redLoadout: 21800, buyTypeBlue: 'Eco',      buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'zekken', weapon: 'Vandal',   site: 'Mid', plant: true, postPlantWin: true,  opAngle: null,        x: 495, y: 440, utility: [{ team: 'red',  agent: 'Omen', ability: 'Dark Cover', x: 520, y: 365 }] },
      { round: 7,  blueSide: 'DEF', winner: 'blue', blueLoadout: 23400, redLoadout: 22600, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'OXY',    weapon: 'Operator', site: 'A', plant: false, postPlantWin: false, opAngle: 'A-Main',    x: 260, y: 390, utility: [{ team: 'blue', agent: 'Killjoy', ability: 'Turret', x: 735, y: 315 }] },
      { round: 8,  blueSide: 'DEF', winner: 'blue', blueLoadout: 22900, redLoadout: 19800, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'neT',    weapon: 'Phantom',  site: 'B', plant: false, postPlantWin: false, opAngle: 'Mid-Arch',  x: 765, y: 310, utility: [{ team: 'blue', agent: 'Killjoy', ability: 'Nanoswarm', x: 755, y: 360 }] },
      { round: 9,  blueSide: 'DEF', winner: 'red',  blueLoadout: 23800, redLoadout: 21900, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'bang',   weapon: 'Phantom',  site: 'A', plant: true,  postPlantWin: true,  opAngle: 'A-Main',    x: 245, y: 330, utility: [{ team: 'red',  agent: 'KAY/O', ability: 'FLASH/drive', x: 255, y: 405 }] },
      { round: 10, blueSide: 'DEF', winner: 'red',  blueLoadout: 12400, redLoadout: 22300, buyTypeBlue: 'Half-Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'Zellsis',weapon: 'Vandal',   site: 'B', plant: true,  postPlantWin: true,  opAngle: null,        x: 740, y: 295, utility: [{ team: 'red',  agent: 'Sova', ability: 'Shock Dart', x: 760, y: 280 }] },
      { round: 11, blueSide: 'DEF', winner: 'blue', blueLoadout: 23200, redLoadout: 22800, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'v1c',    weapon: 'Vandal',   site: 'Mid', plant: false, postPlantWin: false, opAngle: 'A-Main',   x: 505, y: 425, utility: [{ team: 'blue', agent: 'Omen', ability: 'Paranoia', x: 495, y: 465 }] },
      { round: 12, blueSide: 'DEF', winner: 'blue', blueLoadout: 23900, redLoadout: 21500, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'OXY',    weapon: 'Operator', site: 'A', plant: true,  postPlantWin: false, opAngle: 'A-Main',    x: 245, y: 270, utility: [{ team: 'blue', agent: 'Sova', ability: 'Hunter Fury', x: 240, y: 290 }] },
      // Halftime swap (C9 ATK, SEN DEF)
      { round: 13, blueSide: 'ATK', winner: 'red',  blueLoadout: 3900,  redLoadout: 3900,  buyTypeBlue: 'Pistol',   buyTypeRed: 'Pistol',   firstBloodTeam: 'red',  firstBloodPlayer: 'johnqt', weapon: 'Ghost',    site: 'B', plant: false, postPlantWin: false, opAngle: null,        x: 755, y: 330, utility: [{ team: 'red',  agent: 'Killjoy', ability: 'Alarmbot', x: 740, y: 365 }] },
      { round: 14, blueSide: 'ATK', winner: 'red',  blueLoadout: 5100,  redLoadout: 14800, buyTypeBlue: 'Eco',      buyTypeRed: 'Anti-Eco', firstBloodTeam: 'red',  firstBloodPlayer: 'zekken', weapon: 'Spectre',  site: 'A', plant: false, postPlantWin: false, opAngle: null,        x: 265, y: 420, utility: [{ team: 'red',  agent: 'Omen', ability: 'Dark Cover', x: 260, y: 430 }] },
      { round: 15, blueSide: 'ATK', winner: 'blue', blueLoadout: 21400, redLoadout: 16200, buyTypeBlue: 'Full Buy', buyTypeRed: 'Bonus',    firstBloodTeam: 'blue', firstBloodPlayer: 'OXY',    weapon: 'Vandal',   site: 'A', plant: true,  postPlantWin: true,  opAngle: null,        x: 245, y: 295, utility: [{ team: 'blue', agent: 'Omen', ability: 'Dark Cover', x: 300, y: 255 }] },
      { round: 16, blueSide: 'ATK', winner: 'blue', blueLoadout: 22100, redLoadout: 22900, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'mitch',  weapon: 'Vandal',   site: 'B', plant: true,  postPlantWin: true,  opAngle: 'A-Main',    x: 765, y: 285, utility: [{ team: 'blue', agent: 'Sova', ability: 'Recon Bolt', x: 750, y: 260 }] },
      { round: 17, blueSide: 'ATK', winner: 'red',  blueLoadout: 21800, redLoadout: 23400, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'zekken', weapon: 'Operator', site: 'A', plant: false, postPlantWin: false, opAngle: 'A-Main',    x: 255, y: 395, utility: [{ team: 'red',  agent: 'KAY/O', ability: 'ZERO/point', x: 255, y: 445 }] },
      { round: 18, blueSide: 'ATK', winner: 'red',  blueLoadout: 10800, redLoadout: 23600, buyTypeBlue: 'Eco',      buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'zekken', weapon: 'Operator', site: 'Mid', plant: false, postPlantWin: false, opAngle: 'Mid-Arch', x: 515, y: 410, utility: [{ team: 'red',  agent: 'Sova', ability: 'Owl Drone', x: 505, y: 465 }] },
      { round: 19, blueSide: 'ATK', winner: 'blue', blueLoadout: 22600, redLoadout: 23100, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'Xeppaa', weapon: 'Vandal',   site: 'B', plant: true,  postPlantWin: true,  opAngle: 'A-Main',    x: 750, y: 310, utility: [{ team: 'blue', agent: 'KAY/O', ability: 'NULL/cmd', x: 730, y: 300 }] },
      { round: 20, blueSide: 'ATK', winner: 'blue', blueLoadout: 22400, redLoadout: 13200, buyTypeBlue: 'Full Buy', buyTypeRed: 'Half-Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'OXY',    weapon: 'Vandal',   site: 'A', plant: true,  postPlantWin: true,  opAngle: null,        x: 235, y: 290, utility: [{ team: 'blue', agent: 'Omen', ability: 'Paranoia', x: 280, y: 265 }] },
      { round: 21, blueSide: 'ATK', winner: 'red',  blueLoadout: 22900, redLoadout: 23500, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'zekken', weapon: 'Operator', site: 'A', plant: true,  postPlantWin: false, opAngle: 'A-Main',    x: 250, y: 345, utility: [{ team: 'red',  agent: 'Killjoy', ability: 'Lockdown', x: 245, y: 285 }] },
      { round: 22, blueSide: 'ATK', winner: 'red',  blueLoadout: 21400, redLoadout: 23800, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'red',  firstBloodPlayer: 'N4RRATE',weapon: 'Vandal',   site: 'B', plant: true,  postPlantWin: false, opAngle: 'A-Main',    x: 760, y: 295, utility: [{ team: 'red',  agent: 'Sova', ability: 'Shock Dart', x: 755, y: 305 }] },
      { round: 23, blueSide: 'ATK', winner: 'blue', blueLoadout: 22800, redLoadout: 23200, buyTypeBlue: 'Full Buy', buyTypeRed: 'Full Buy', firstBloodTeam: 'blue', firstBloodPlayer: 'OXY',    weapon: 'Vandal',   site: 'Mid', plant: true, postPlantWin: true,  opAngle: 'A-Main',    x: 525, y: 380, utility: [{ team: 'blue', agent: 'Omen', ability: 'Dark Cover', x: 565, y: 325 }] },
      { round: 24, blueSide: 'ATK', winner: 'blue', blueLoadout: 23100, redLoadout: 18400, buyTypeBlue: 'Full Buy', buyTypeRed: 'Force',    firstBloodTeam: 'blue', firstBloodPlayer: 'v1c',    weapon: 'Phantom',  site: 'B', plant: true,  postPlantWin: true,  opAngle: null,        x: 745, y: 300, utility: [{ team: 'blue', agent: 'Killjoy', ability: 'Lockdown', x: 740, y: 315 }] }
    ]
  }
];

export function getSeriesById(id) {
  return BUNDLED_SERIES.find((s) => s.id === id) || BUNDLED_SERIES[0];
}
