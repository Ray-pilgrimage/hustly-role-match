// Census of every publicly listed competition on hustlyspace.com.
// Uses only the public, unauthenticated JSON endpoints the site's own pages call.
// Stores competition-level facts and counts only: no names, avatars or contacts of people.
// Usage: node scripts/census.mjs   (writes research/competitions.json + research/competitions.csv)
import { writeFileSync, mkdirSync } from 'node:fs';

const API = 'https://api.backend.hustlyspace.com/api/v1';
const SITE = 'https://hustlyspace.com';
const UA = 'hustly-census/1.0 (public-data research script)';
const DELAY_MS = 1100; // <= ~1 request per second
const OUT = new URL('../research/', import.meta.url);

const sleep = ms => new Promise(r => setTimeout(r, ms));
let calls = 0;
async function get(path) {
  for (let attempt = 1; ; attempt++) {
    await sleep(DELAY_MS);
    calls++;
    const res = await fetch(API + path, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    if (res.ok) return (await res.json()).data;
    // Stop on blocks instead of working around them; retry only transient server errors.
    if (res.status === 403 || res.status === 429 || attempt >= 3) throw new Error(`${res.status} on ${path}`);
  }
}

async function listAll(query = '') {
  const items = [];
  // The API's "offset" is a page index, not a row offset.
  for (let page = 0; ; page++) {
    const d = await get(`/competitions?limit=50&offset=${page}${query}`);
    items.push(...d.items);
    if (items.length >= d.meta.totalItems || d.items.length === 0) return items;
  }
}

const len = s => (typeof s === 'string' ? s.trim().length : 0);
const collectedAt = new Date().toISOString();

const all = await listAll();
console.log(`listed ${all.length} competitions`);

// The site's own status label (Upcoming/Open/Ongoing/Completed) is only exposed as a list filter.
const statusOf = {};
for (const s of ['Upcoming', 'Open', 'Ongoing', 'Completed']) {
  for (const c of await listAll(`&status=${s}`)) statusOf[c.id] = s;
}

const rows = [];
for (const c of all) {
  // Pool context = the public "Team matching" page header counts.
  const ctx = await get(`/competitions/${c.id}/pool/context`).catch(e => ({ error: e.message }));
  const counts = ctx.counts || {};
  // Team cards: keep only role tags and sizes, never team names, descriptions or captains.
  const teams = [];
  if (counts.teams > 0) {
    for (let page = 0; ; page++) {
      const d = await get(`/competitions/${c.id}/teams?offset=${page}&limit=100&sort=recommended&view=card`);
      teams.push(...d.items);
      if (teams.length >= d.meta.totalItems || d.items.length === 0) break;
    }
  }
  const lookingFor = {};
  for (const t of teams) for (const r of t.lookingFor || []) lookingFor[r] = (lookingFor[r] || 0) + 1;

  rows.push({
    id: c.id,
    slug: c.slug,
    url: `${SITE}/c/${c.shortCode}`,
    pool_url: `${SITE}/competition/${c.id}/pool`,
    title: c.name,
    organizer: c.hostName,
    host_type: c.hostType,
    type_label: c.type,
    categories: (c.categories || []).flatMap(g => g.child.map(ch => `${g.parent.name} > ${ch.name}`)).join(' | '),
    status: statusOf[c.id] || null,
    created_at: c.createdAt,
    start_date: c.startDate,
    end_date: c.endDate,
    registration_opens: c.poolStartDate,
    registration_deadline: c.poolDeadline,
    min_team_size: c.minTeamSize,
    max_team_size: c.maxTeamSize,
    eligibility: (c.participantType || []).join('|'),
    location: c.location?.name || null,
    registration_method: c.registrationMethod,
    allow_find_teammates: c.allowFindTeammates,
    view_count: c.viewCount,
    total_participants: c.totalParticipants, // shown on the site as "N in team matching"
    pool_phase: ctx.phase || null,
    pool_teams: counts.teams ?? null,
    pool_registered_teams: counts.registeredTeams ?? null,
    pool_participants: counts.participants ?? null,
    teams_listed: teams.length,
    teams_open_to_join: teams.filter(t => t.openToJoin).length,
    team_members_listed: teams.reduce((a, t) => a + (t.memberCount || 0), 0),
    team_capacity_listed: teams.reduce((a, t) => a + (t.capacity || 0), 0),
    teams_looking_for: Object.entries(lookingFor).map(([k, v]) => `${k}:${v}`).join('|'),
    prize: (c.prizeInfo || []).map(p => [p.name, p.description].filter(Boolean).join(': ')).join(' | ') || null,
    description_len: len(c.description),
    rules_len: len(c.termAndConditions) + (c.rounds || []).reduce((a, r) => a + len(r.rules) + len(r.description), 0),
    rounds: (c.rounds || []).length,
    collected_at: collectedAt,
  });
  if (rows.length % 20 === 0) console.log(`${rows.length}/${all.length}`);
}

mkdirSync(OUT, { recursive: true });
writeFileSync(new URL('competitions.json', OUT), '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
const cols = Object.keys(rows[0]);
const cell = v => (v == null ? '' : /[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
writeFileSync(new URL('competitions.csv', OUT), '﻿' + [cols.join(','), ...rows.map(r => cols.map(k => cell(r[k])).join(','))].join('\n') + '\n');

// Self-check: every listed competition is saved once and has a site status.
console.assert(new Set(rows.map(r => r.id)).size === all.length, 'duplicate or missing ids');
console.assert(rows.every(r => r.status), 'some competitions have no status');
console.log(`saved ${rows.length} rows, ${calls} API calls, collected_at ${collectedAt}`);
