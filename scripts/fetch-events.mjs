// Writes upcoming NHL home games in Toronto, Ottawa and Montreal to events.json, using the NHL's public web feed.
// Usage: node scripts/fetch-events.mjs [output file]
import { writeFile } from 'node:fs/promises';

const API = process.env.NHL_API || 'https://api-web.nhle.com/v1';
const OUT = process.argv[2] || 'events.json';
// team, venue id in the app, and what the venue must be called, so games played elsewhere are left out
const TEAMS = [
  ['TOR', 'scotia', /scotiabank arena/i, 'Toronto Maple Leafs'],
  ['OTT', 'ctc', /canadian tire centre/i, 'Ottawa Senators'],
  ['MTL', 'bell', /centre bell|bell centre/i, 'Montreal Canadiens'],
];

function tidy(game, venue, home) {
  // start time is given in UTC; the venue's own offset turns it into local time
  const [, sign, h, m] = /^([+-])(\d\d):(\d\d)$/.exec(game.venueUTCOffset);
  const local = new Date(Date.parse(game.startTimeUTC) + (sign === '-' ? -1 : 1) * (h * 60 + +m) * 60000).toISOString();
  const away = game.awayTeam, link = game.ticketsLink || '';
  return {
    v: venue, k: 'hockey', date: game.gameDate,
    name: `${home} vs. ${away.placeName.default} ${away.commonName.default}` + (game.gameType === 1 ? ' (preseason)' : ''),
    time: game.gameScheduleState === 'TBD' ? null : local.slice(11, 16),
    url: link.startsWith('https://') ? link : '',
    ...(game.gameScheduleState === 'PPD' && { postponed: true }),
  };
}

const events = [];
for (const [team, venue, name, home] of TEAMS) {
  const res = await fetch(`${API}/club-schedule-season/${team}/now`);
  if (!res.ok) throw new Error(`The NHL feed answered ${res.status} for ${team}`);
  const { games } = await res.json();
  const next = games.filter(g => g.homeTeam.abbrev === team && ['FUT', 'PRE'].includes(g.gameState) && g.gameScheduleState !== 'CNCL' && name.test(g.venue.default));
  events.push(...next.map(g => tidy(g, venue, home)));
  console.log(`${team}: ${next.length} home games to come`);
}
events.sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), events }));
