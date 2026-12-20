# GLIetje

A small app to record GLI (gecombineerde leefstijlinterventie) measurements on your phone.
Plain HTML, CSS and JavaScript: no build step, no server, no accounts.

- Data is saved in the browser on your phone (localStorage) and never leaves it.
- Works offline once opened (service worker in `sw.js`).
- Installable: open it in the browser and choose "Add to Home Screen".
- Settings: height (for BMI), CSV export, JSON backup and restore.

![List](docs/screenshot-list.png) ![Form](docs/screenshot-form.png)

## Run locally

    python3 -m http.server 8000

Then open http://localhost:8000.

## Updating

The service worker is network-first, so updates show up as soon as the phone is online. Bump `CACHE` in `sw.js` when you add or rename files.
