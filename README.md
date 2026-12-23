# Seatview

See the view from your seat, in 3D, at the big venues in Toronto, Ottawa and Montreal.

**Live site:** https://zorze23.github.io/seatview/

Pick hockey, soccer, football or a concert, choose a venue, tap a section, then tap a seat and look around.

Venues: Scotiabank Arena, BMO Field, Rogers Centre, Canadian Tire Centre, TD Place Stadium, Bell Centre, Stade Saputo and Molson Stadium.

## How it works

Everything is in `index.html`: plain JavaScript and [Three.js](https://threejs.org) r128, loaded from a CDN. There is no build step. The `img` folder holds stills captured from the app's own 3D scenes.

To run it locally, start `python3 -m http.server` in this folder and open http://localhost:8000.

## Disclaimer

This is an unofficial demo and is not affiliated with any venue, team or ticket seller. The 3D models are approximate. Prices and seat availability are made up.
