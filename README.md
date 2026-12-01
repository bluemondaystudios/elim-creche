# Elim website

Static website for **Elim**, one brand with two branches:

| Branch | Page | Details |
|---|---|---|
| Elim Daycare & ECD Centre | `daycare.html` | Nebo Road, Ga Moloi, Motwaneng · ages 0–6 · Mon–Sat 06h00–18h00 |
| Elim Private Primary School | `primary-school.html` | Mohlarekoma, next to Moreko Secondary School · Grade R–3 · Mon–Fri 07h00–14h30 |

Other pages: `index.html` (home and branch chooser), `gallery.html` (filterable photos with a lightbox), `contact.html` (both branches plus an enrolment form that opens WhatsApp or email with the message filled in, so no backend is needed).

## Structure
```
src/pages/*.html     page content (edit these)
src/build.py         wraps pages in the shared header/footer/nav → writes *.html in the root
*.html               built pages (deployed as-is, plain HTML)
assets/css/styles.css
assets/js/main.js    mobile nav, gallery filter/lightbox, enquiry form
assets/img/          optimised photos, logo (logo.png / logo-white.png), favicon
```

## Editing
Edit a file in `src/pages/`, then run `python3 src/build.py` (needs Pillow: `pip install pillow`).
The header, footer, menu, branch switcher and Google structured data live in `src/build.py`, so a phone number only has to be changed in one place there (plus the page text and `assets/js/main.js` for the WhatsApp number).

## Run / deploy
Open `index.html` in a browser, or upload the folder (without `src/`) to any static host (Netlify, GitHub Pages, cPanel, etc.). Set `404.html` as the not-found page.

## To confirm with the client
- Exact map pins for both branches (the links currently search Google Maps by area name).
- Whether to advertise "Day & night care / boarding" (it's on the building sign and the TikTok handle).
- Fees, the registration documents list, and any staff names or photos they want to feature.
- **Photos of the Primary School.** All current photos come from the Daycare's TikTok, so the Primary School page uses general photos of Elim children. Real classroom and building photos from Mohlarekoma should replace them.
- Consent for publishing photos of the children (the current photos come from their public TikTok).
