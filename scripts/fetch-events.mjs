// Fetches upcoming events at Seatview's venues from Ticketmaster's Discovery API and writes events.json.
// Needs the TM_KEY environment variable. Usage: node scripts/fetch-events.mjs [output file]
import { writeFile } from 'node:fs/promises';

const KEY = process.env.TM_KEY;
const API = process.env.TM_API || 'https://app.ticketmaster.com/discovery/v2';
const OUT = process.argv[2] || 'events.json';

// id used by the app, words to search for, what the venue name must match (and not match), city, event kinds the app can show
const VENUES = [
  ['scotia', 'Scotiabank Arena', /^scotiabank arena/i, /toronto/i, ['hockey', 'concert']],
  ['rogers', 'Rogers Centre', /^rogers centre$/i, /toronto/i, ['concert']],
  ['bmo', 'BMO Field', /^bmo field/i, /toronto/i, ['soccer', 'football']],
  ['ctc', 'Canadian Tire Centre', /^canadian tire centre/i, /ottawa|kanata/i, ['hockey', 'concert']],
  ['tdplace', 'TD Place', /^td place(?!.*arena)/i, /ottawa/i, ['soccer', 'football']],
  ['bell', 'Centre Bell', /centre bell|bell centre/i, /montr[eé]al/i, ['hockey', 'concert']],
  ['saputo', 'Saputo', /saputo/i, /montr[eé]al/i, ['soccer']],
  ['molson', 'Molson', /molson.*stadium|stade.*molson/i, /montr[eé]al/i, ['football']],
];
const EXTRAS = /parking|stationnement|suite|deposit|upgrade|lounge|shuttle|add-on|season ticket|flex pack/i;

export const kindOf = event => {
  const c = (event.classifications || []).find(x => x.primary) || (event.classifications || [])[0] || {};
  if (c.segment?.name === 'Music') return 'concert';
  if (c.segment?.name !== 'Sports') return null;
  return { Hockey: 'hockey', Soccer: 'soccer', Football: 'football' }[c.genre?.name] || null;
};

const wait = ms => new Promise(done => setTimeout(done, ms));
async function get(path, params) {
  await wait(250); // the free tier allows five requests a second
  const res = await fetch(`${API}/${path}.json?${new URLSearchParams({ ...params, apikey: KEY })}`);
  // never print the address: it contains the key
  if (!res.ok) throw new Error(`Ticketmaster answered ${res.status} for ${path}` + (res.status === 401 ? '. Check the TM_KEY secret.' : ''));
  return res.json();
}

export function tidy(event, venue, kinds) {
  const kind = kindOf(event), start = event.dates?.start, status = event.dates?.status?.code;
  if (!kinds.includes(kind) || !start?.localDate || EXTRAS.test(event.name) || status === 'canceled' || status === 'cancelled') return null;
  const price = (event.priceRanges || []).find(p => p.currency === 'CAD' && p.min > 0);
  return {
    v: venue, k: kind, name: event.name, date: start.localDate,
    time: start.timeTBA || start.noSpecificTime ? null : (start.localTime || '').slice(0, 5) || null,
    url: event.url, ...(price && { min: Math.round(price.min), max: Math.round(price.max) }),
    ...(status === 'postponed' && { postponed: true }),
  };
}

async function main() {
  if (!KEY) throw new Error('TM_KEY is not set. Add it under Settings, Secrets and variables, Actions.');
  const events = new Map(), startDateTime = new Date().toISOString().slice(0, 19) + 'Z';
  for (const [id, keyword, name, city, kinds] of VENUES) {
    const found = (await get('venues', { keyword, countryCode: 'CA', size: 50 }))._embedded?.venues || [];
    const matches = found.filter(v => name.test(v.name || '') && city.test(v.city?.name || ''));
    let kept = 0;
    for (const { id: venueId } of matches) {
      const list = (await get('events', { venueId, startDateTime, sort: 'date,asc', size: 200 }))._embedded?.events || [];
      for (const raw of list) {
        const e = tidy(raw, id, kinds);
        // the same event is often listed several times (presales, resale, packages): keep the first
        const key = e && [e.v, e.k, e.date, e.time].join();
        if (e && !events.has(key)) { events.set(key, e); kept++; }
      }
    }
    console.log(`${keyword}: ${matches.length} venue listing(s), ${kept} event(s)`);
  }
  const list = [...events.values()].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), events: list }));
  console.log(`Wrote ${list.length} events`);
}
if (process.argv[1]?.endsWith('fetch-events.mjs')) main().catch(e => { console.error(e.message); process.exit(1); });
