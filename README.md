# HARV Ayurveda — Website

The official brand and product website for **HARV Ayurveda**, built as a static site for GitHub Pages. No build step, no backend — just HTML, CSS and vanilla JavaScript.

Live tagline: *Live Healthy. Live Better.*

## What this site is for

This is a **brand awareness, product information and business networking** site for HARV Ayurveda and its flagship product, **HB A1CARE Syrup**. It is deliberately **not** an online shop: there is no cart, no checkout, no prices, and no "buy now" anywhere on the site. Visitors (distributors, stockists, chemists, retailers and individual customers) are directed to WhatsApp, phone or email to get in touch.

## Project structure

```
index.html                   Single-page site (all sections, anchored by id)
404.html                     Branded "page not found" page
css/style.css                All styles
js/main.js                   All behaviour (loader, reveal animations, language toggle,
                              ingredient wheel/carousel, product scroll-story, enquiry
                              wizard, FAQ accordion, mobile menu, etc.)
assets/
  images/                    Logo, leaf mark (SVG source of truth: leaf.svg), OG image,
                              placeholder photo-slot graphics
  icons/                     Generated favicon/touch-icon PNGs
  docs/                      Pre-generated Distributor & Chemist info-sheet PDF
logo.png, leaf.png,
favicon.png, favicon.ico     Root-level copies kept for compatibility with anything
                              that expects them at the site root
manifest.json                PWA manifest
sitemap.xml, robots.txt      SEO files
CNAME                        Custom domain for GitHub Pages (see below)
```

## Editing content

Almost everything on the page is plain HTML text inside `index.html`. Each visible piece of English copy is paired with a Hindi translation right next to it:

```html
<span lang="en">Live Healthy.</span><span lang="hi">स्वस्थ जिएं.</span>
```

Only one of the pair is shown at a time (controlled by `css/style.css` and the language toggle in `js/main.js`), so to edit copy, change the text inside the matching `lang="en"` / `lang="hi"` span and leave the structure alone.

**Only edit the facts that are already approved.** The content on this site (ingredients, certifications, contact details, business rules) was written strictly from information the client approved. Don't add new claims, statistics, certificate numbers, or health/efficacy claims about HB A1CARE — see "Facts and compliance" below.

The 21-ingredient list for HB A1CARE intentionally names only 11 ingredients (the ones the client confirmed) plus "and other carefully selected ingredients." **Do not invent the remaining 10 ingredient names** — if the client provides them, add them to the `INGREDIENTS` array near the top of the "Ingredient data + wheel + carousel" section in `js/main.js`, following the existing `{ common, commonHi, trad, latin }` shape, and update the `+N more` count in the same file and in the hero ingredient-chip list in `index.html`.

## Facts and compliance (please read before editing)

This site follows strict rules set by the client:

- **No health claims.** Never say HB A1CARE cures, treats, reverses, controls or prevents diabetes or any disease, and never add numeric efficacy claims ("reduces sugar by X%", etc). The only approved description is that it is "developed for people interested in Ayurvedic wellness and blood sugar management."
- **No invented facts.** Don't add testimonials, reviews, "doctor recommended" language, awards, customer counts, or certificate/licence numbers that weren't supplied by the client.
- **No e-commerce.** Don't add a cart, prices, discounts or a checkout flow.
- **Keep the footer disclaimer text exactly as written.**
- **Ingredient cards show only three things:** common name, Hindi/Sanskrit name, and botanical (Latin) name. No added "traditional use" or benefit text unless the client has approved it in writing.

## The Hindi translation

The Hindi (हिन्दी) copy throughout the site was written to carry the same meaning as the English and to follow the same compliance rules above, but **it has not been reviewed by a native-speaking member of the HARV team**. Please have someone proofread the Hindi copy before relying on it with real customers or distributors, and flag anything that reads awkwardly.

## Photos the client should send

Several places on the site use a clearly-labelled placeholder graphic (dashed border, icon, caption) instead of a real photo, so the page still looks intentional today and only improves once photos arrive. Replace the placeholder `<img>`/`<div class="photo-slot">` elements with real photos once available:

1. HB A1CARE Syrup bottle — clean product photo, ideally on a plain or lightly textured background.
2. The product packaging / carton, if there is one.
3. The complimentary Yoga & Nutrition booklet (cover and/or a sample inside page).
4. A general Ayurveda/herbal ingredients photo (botanicals, mortar and pestle, herbs — not a stock photo of a person).
5. A yoga or nutrition lifestyle photo representing the brand's four pillars.
6. Once the HARV Wellness Centre address is confirmed, an embedded map or a real architectural photo to replace the current illustrated placeholder.

No stock photography of identifiable people has been used anywhere, per the client's instruction.

## The custom domain (harvayurveda.com)

The client has purchased `www.harvayurveda.com` and the apex domain `harvayurveda.com`. This repository is ready for it, but **two things must be done by hand in the GitHub and domain-registrar dashboards** — they cannot be done from this environment:

**1. In this repository's GitHub Pages settings** (Settings → Pages):
- Source: Deploy from a branch → `main` → `/ (root)`
- Custom domain: enter `www.harvayurveda.com` (the `CNAME` file in this repo already contains this, which is what makes the custom-domain field appear pre-filled)
- Once GitHub verifies the DNS (next step), tick **Enforce HTTPS**

**2. At the domain registrar / DNS provider for harvayurveda.com**, remove any existing "parked domain" records first, then add:

For the apex domain (`harvayurveda.com`) — four `A` records, all pointing to GitHub Pages:
```
A    @    185.199.108.153
A    @    185.199.109.153
A    @    185.199.110.153
A    @    185.199.111.153
```

For the `www` subdomain:
```
CNAME   www   advayaggarwal38-arch.github.io
```

DNS changes can take anywhere from a few minutes to ~24 hours to propagate. Until the domain is live, the site is fully reachable at:

`https://advayaggarwal38-arch.github.io/harv-ayurveda/`

The site uses relative paths throughout, so it works correctly at both that temporary address and the final `https://www.harvayurveda.com/` address without any code changes.

> Note: a `CNAME` file was previously added and then removed from this repository before this work began. It has been re-added with the correct content (`www.harvayurveda.com`); if it was removed on purpose for an unrelated reason, please check with whoever removed it.

## Local development

No build step, no dependencies to install. Just serve the folder and open it:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Credits / third-party

- Fonts: Google Fonts (Cormorant Garamond, Inter, Noto Sans/Serif Devanagari)
- Optional enhancement libraries: GSAP + ScrollTrigger, loaded from cdnjs with Subresource Integrity. The site is fully functional, accessible and animated (via CSS transitions and IntersectionObserver) without them — they're a progressive enhancement, not a dependency.
