# Elim website

Static website for **Elim**, one brand with two branches:

| Branch | Page | Details |
|---|---|---|
| Elim Daycare & ECD Centre | `daycare.html` | Nebo Road, Ga Moloi, Motwaneng · ages 0–6 · Mon–Sat 06h00–18h00 |
| Elim Private Primary School | `primary-school.html` | Mohlarekoma, next to Moreko Secondary School · Grade R–3 · Mon–Fri 07h00–14h30 |

Other pages: `index.html` (home and branch chooser), `gallery.html` (filterable photos with a lightbox), `contact.html` (both branches plus an enrolment form that opens WhatsApp or email with the message filled in, so no backend is needed).

## Structure
```
*.html               pages (plain HTML, no build step)
assets/css/styles.css
assets/js/main.js    mobile nav, gallery filter/lightbox, enquiry form
assets/img/          optimised photos, logo (logo.png / logo-white.png), favicon
```

## Run / deploy
Open `index.html` in a browser, or upload the folder to any static host (Netlify, GitHub Pages, cPanel, etc.).

## To confirm with the client
- Exact map pins for both branches (the links currently search Google Maps by area name).
- Whether to advertise "Day & night care / boarding" (it's on the building sign and the TikTok handle).
- Fees, the registration documents list, and any staff names or photos they want to feature.
- Consent for publishing photos of the children (the current photos come from their public TikTok).
