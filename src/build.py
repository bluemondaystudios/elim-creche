"""Builds the site's HTML pages.

Each file in src/pages/ holds a small header (title/desc), a line with ---, then
the page body. This script wraps every body in the shared header, footer and
navigation, adds width/height to images (prevents layout jumps), and writes the
finished pages to the repository root.

Usage:  python3 src/build.py
"""
import json, pathlib, re
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PARTS = ROOT / "src" / "pages"

# Structured data so Google shows both branches correctly (address, hours, phone).
SCHEMA = json.dumps({
    "@context": "https://schema.org",
    "@graph": [
        {"@type": "ChildCare", "name": "Elim Daycare & ECD Centre",
         "telephone": "+27712961179", "email": "elimdaycare1973@gmail.com",
         "address": {"@type": "PostalAddress", "streetAddress": "Nebo Road", "addressLocality": "Ga Moloi, Motwaneng", "addressCountry": "ZA"},
         "openingHoursSpecification": {"@type": "OpeningHoursSpecification",
             "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "opens": "06:00", "closes": "18:00"}},
        {"@type": "ElementarySchool", "name": "Elim Private Primary School",
         "telephone": ["+27712961179", "+27763247236"], "email": "elimdaycare1973@gmail.com",
         "address": {"@type": "PostalAddress", "addressLocality": "Mohlarekoma (next to Moreko Secondary School)", "addressCountry": "ZA"},
         "openingHoursSpecification": {"@type": "OpeningHoursSpecification",
             "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "07:00", "closes": "14:30"}},
    ],
}, indent=1)

_sizes = {}
def add_img_sizes(html):
    def fix(m):
        tag = m.group(0)
        if " width=" in tag:
            return tag
        src = re.search(r'src="(assets/img/[^"]+)"', tag)
        if not src:
            return tag
        path = ROOT / src.group(1)
        if path not in _sizes:
            _sizes[path] = Image.open(path).size
        w, h = _sizes[path]
        return tag[:-1].rstrip() + f' width="{w}" height="{h}">'
    return re.sub(r"<img\b[^>]*>", fix, html)

SWITCH = {"daycare.html", "primary-school.html"}
def branch_switch(fname):
    if fname not in SWITCH:
        return ""
    d = ' aria-current="page"' if fname == "daycare.html" else ""
    s = ' aria-current="page"' if fname == "primary-school.html" else ""
    return f'''
  <nav class="switch" aria-label="Choose a branch">
    <div class="wrap">
      <span class="switch__label">Branch:</span>
      <a class="switch__ecd" href="daycare.html"{d}>Daycare &amp; ECD <small>0–6 yrs · Ga Moloi</small></a>
      <a class="switch__pri" href="primary-school.html"{s}>Primary School <small>Gr R–3 · Mohlarekoma</small></a>
    </div>
  </nav>'''

NAV = [("index.html", "Home"), ("daycare.html", "Daycare &amp; ECD"), ("primary-school.html", "Primary School"),
       ("gallery.html", "Gallery"), ("contact.html", "Contact")]

WA_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5.1 9.9 10 5.2 16 5.2s10.9 4.7 10.9 10.6S22 26.4 16 26.4zm6-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5 2.8 1.1 3.4.9 4 .8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.1-.3-.2-.6-.4z"/></svg>'

def page(fname, title, desc, body):
    links = "\n".join(
        f'        <li><a href="{h}"{" aria-current=\"page\"" if h == fname else ""}>{t}</a></li>' for h, t in NAV)
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="assets/img/welcome-wall-day-night.webp">
  <meta name="theme-color" content="#222e8c">
  <link rel="icon" type="image/png" href="assets/img/favicon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/styles.css">
  <script>document.documentElement.classList.add("js")</script>
  <script type="application/ld+json">
{SCHEMA}
  </script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>

  <div class="topbar">
    <div class="wrap">
      <span><span class="topbar__badge">2027</span> Registration open <span class="hide-sm">at both branches</span></span>
      <span>Call / WhatsApp <a href="tel:+27712961179">071 296 1179</a></span>
    </div>
  </div>

  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="index.html" aria-label="Elim home">
        <img src="assets/img/logo.png" alt="Elim logo" width="568" height="173">
        <span>Daycare &amp; ECD Centre · Private Primary School</span>
      </a>
      <button class="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Menu">☰</button>
      <nav class="nav" id="site-nav" aria-label="Main">
        <ul>
{links}
          <li><a class="btn btn--sun" href="contact.html#enrol">Enrol now</a></li>
        </ul>
      </nav>
    </div>
  </header>
{branch_switch(fname)}

  <main id="main">
{body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="cols">
        <div>
          <img class="logo" src="assets/img/logo-white.png" alt="Elim" width="568" height="173">
          <p>One Elim family, two branches — caring for little ones from birth and teaching them through to Grade 3.</p>
        </div>
        <div>
          <h4>Elim Daycare &amp; ECD</h4>
          <ul>
            <li>Nebo Road, Ga Moloi, Motwaneng</li>
            <li>Ages 0 – 6 years</li>
            <li>Mon – Sat · 06h00 – 18h00</li>
            <li><a href="daycare.html">Visit the Daycare page →</a></li>
          </ul>
        </div>
        <div>
          <h4>Elim Private Primary</h4>
          <ul>
            <li>Mohlarekoma, next to Moreko Secondary School</li>
            <li>Grade R – Grade 3 (4 – 9 years)</li>
            <li>Mon – Fri · 07h00 – 14h30</li>
            <li><a href="primary-school.html">Visit the School page →</a></li>
          </ul>
        </div>
        <div>
          <h4>Get in touch</h4>
          <ul>
            <li><a href="tel:+27712961179">071 296 1179</a></li>
            <li><a href="tel:+27763247236">076 324 7236</a></li>
            <li><a href="mailto:elimdaycare1973@gmail.com">elimdaycare1973@gmail.com</a></li>
            <li><a href="https://www.tiktok.com/@elim.day.night.ca" target="_blank" rel="noopener">TikTok @elim.day.night.ca</a></li>
          </ul>
        </div>
      </div>
      <div class="legal">
        <span>© <span data-year>2026</span> Elim Daycare &amp; ECD Centre · Elim Private Primary School</span>
        <span>Nurturing Young Minds, Building Bright Futures.</span>
      </div>
    </div>
  </footer>

  <a class="wa-float" href="https://wa.me/27712961179" target="_blank" rel="noopener" aria-label="Chat with Elim on WhatsApp">{WA_SVG}</a>

  <nav class="actionbar" aria-label="Quick contact">
    <a href="tel:+27712961179"><span aria-hidden="true">📞</span>Call</a>
    <a href="https://wa.me/27712961179" target="_blank" rel="noopener"><span aria-hidden="true">💬</span>WhatsApp</a>
    <a class="actionbar__main" href="contact.html#enrol"><span aria-hidden="true">✍️</span>Enrol</a>
  </nav>
  <script src="assets/js/main.js"></script>
</body>
</html>
'''

for part in sorted(PARTS.glob("*.html")):
    raw = part.read_text()
    meta, body = raw.split("\n---\n", 1)
    m = dict(line.split(": ", 1) for line in meta.strip().splitlines())
    (ROOT / part.name).write_text(add_img_sizes(page(part.name, m["title"], m["desc"], body.rstrip())))
    print("built", part.name)
