# Seatview

See the view from your seat, in 3D, at the big venues in Toronto, Ottawa and Montreal.

**Live site:** https://zorze23.github.io/seatview/

Pick hockey, soccer, football or a concert, choose a venue, tap a section, then tap a seat and look around.

Venues: Scotiabank Arena, BMO Field, Rogers Centre, Canadian Tire Centre, TD Place Stadium, Bell Centre, Stade Saputo and Molson Stadium.

## How it works

Everything is in `index.html`: plain JavaScript and [Three.js](https://threejs.org) r128, loaded from a CDN. There is no build step. The `img` folder holds stills captured from the app's own 3D scenes.

To run it locally, start `python3 -m http.server` in this folder and open http://localhost:8000.

## Upcoming events

`.github/workflows/events.yml` runs once a day. It reads upcoming events from Ticketmaster's Discovery API (`scripts/fetch-events.mjs`) and replaces the file on the `data` branch, which the site loads. The list shows only when that file exists. Past lists aren't kept, because Ticketmaster's terms don't allow archiving.

Setup: get a free key at https://developer.ticketmaster.com, save it as a repository secret named `TM_KEY`, then run "Update events" from the Actions tab.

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
