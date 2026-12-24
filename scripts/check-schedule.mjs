// Checks schedule.json before it is saved. Usage: node scripts/check-schedule.mjs [previous-schedule.json]
// Exits with an error if anything looks wrong, including losing many upcoming events compared with the previous file.
import { readFileSync } from 'node:fs';
const VENUES = { soccer: ['bmo', 'tdplace', 'saputo'], football: ['molson', 'tdplace', 'bmo'], concert: ['bell', 'scotia', 'ctc', 'rogers'] };
const HOSTS = ['ticketmaster.ca', 'bmofield.com', 'scotiabankarena.com', 'centrebell.ca', 'canadiantirecentre.com', 'cfmontreal.com', 'torontofc.ca', 'montrealalouettes.com', 'ottawaredblacks.com', 'argonauts.ca', 'tdplace.ca', 'atleticoottawa.canpl.ca', 'livenation.com', 'livenation.ca', 'mlb.com', 'evenko.ca'];
const load = f => JSON.parse(readFileSync(f, 'utf8'));
const now = load('schedule.json'), bad = [], seen = new Set(), today = new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d\d-\d\d$/.test(now.checked)) bad.push('"checked" must be a date');
let last = '';
for (const e of now.events) {
  const id = [e.date, e.time || '', e.v, e.k, e.name].join(' '), say = m => bad.push(id + ': ' + m);
  if (!VENUES[e.k]?.includes(e.v)) say('unknown sport or venue');
  if (!/^\d{4}-\d\d-\d\d$/.test(e.date) || isNaN(Date.parse(e.date))) say('bad date');
  if (e.time !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)) say('bad time');
  if (typeof e.name !== 'string' || !e.name.trim() || e.name.length > 90 || /[<>]/.test(e.name)) say('bad name');
  try { const u = new URL(e.url), h = u.hostname; if (u.protocol !== 'https:' || !HOSTS.some(x => h === x || h.endsWith('.' + x))) say('link is not on an approved site'); } catch { say('bad link'); }
  if (Object.keys(e).some(k => !['v', 'k', 'name', 'date', 'time', 'url', 'postponed'].includes(k))) say('unexpected field');
  if (seen.has(id)) say('listed twice'); seen.add(id);
  if (e.date + (e.time || '') < last) say('out of order'); last = e.date + (e.time || '');
}
if (process.argv[2]) {
  const n = d => d.events.filter(e => e.date >= today).length, a = n(load(process.argv[2])), b = n(now);
  if (b < a * .8) bad.push(`only ${b} upcoming events, was ${a}`);
  console.log(`${a} upcoming events before, ${b} now`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`OK: ${now.events.length} events`);
