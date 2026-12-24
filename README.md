# SeatView

See the view from your seat, in 3D, at the big venues in Toronto, Ottawa and Montreal.

**Live site:** https://zorze23.github.io/seatview/

Pick a city, then a sport and its venue, tap a section, then tap a seat and look around.

Venues: Scotiabank Arena, BMO Field, Rogers Centre, Canadian Tire Centre, TD Place Stadium, Bell Centre, Stade Saputo and Molson Stadium.

## How it works

Everything is in `index.html`: plain JavaScript and [Three.js](https://threejs.org) r128, loaded from a CDN. There is no build step. The `loops` folder holds pictures and short clips made from the app's own 3D scenes for the start screen: `w` for wide screens, `p` for phones. The typeface is Archivo (SIL Open Font License, in `fonts`).

To run it locally, start `python3 -m http.server` in this folder and open http://localhost:8000.

## Upcoming events

- **Hockey** updates itself. `.github/workflows/events.yml` runs once a day, reads the Leafs, Senators and Canadiens home schedules from the NHL's public web feed (`scripts/fetch-events.mjs`) and saves them on the `data` branch, which the site loads. No key is needed. The feed is undocumented, so it could change.
- **Soccer, football and concerts** are in `schedule.json`. A weekly scheduled task looks them up on official team, venue and ticket pages, adds direct ticket links where they exist, and runs `node scripts/check-schedule.mjs` before saving. Some games aren't on sale yet, so they link to the team's ticket page. Atlético Ottawa isn't in it, because no 2027 schedule was found. Past dates hide themselves.

## Prices

Prices are rough averages in Canadian dollars, not quotes. Each venue has one average (`PRICE` in `index.html`). Seats are weighted by section and row, then scaled so the venue still averages that number. Averages were estimated in December 2026 from published figures, and sources often disagree:

| | Average used | Based on |
|---|---|---|
| Hockey | Montreal $300, Toronto $210, Ottawa $105 | TicketData's 2026-27 cheapest-seat prices, CBC, and a published $103 average for Ottawa |
| Soccer | BMO Field $60, Saputo $55, TD Place $45 | SeatPick, StarTickets and TicketSmarter averages |
| Football | Molson $75, TD Place $70, BMO Field $55 | General CFL price ranges; the weakest of these estimates |
| Concerts | Arenas $140, Rogers Centre $300 | Pollstar averages of about US$99 (arenas) and US$216 (stadium tours), converted roughly |

## Disclaimer

This is an unofficial demo and is not affiliated with any venue, team or ticket seller. The 3D models are approximate. Prices are rough estimates, and which seats are free is made up.
