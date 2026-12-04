# Supertherm Corporations — Website Revamp

A modern, animated rebuild of [superthermcorporations.com](https://www.superthermcorporations.com/)
for **Supertherm Corporations**, a manufacturer of induction heating equipment.

**Design (v1 refresh):** the dark industrial theme of the first version, near-black
surfaces with a molten-orange accent and a light theme toggle, set in Space Grotesk
(headings) and Inter (text). Layouts for the gallery, the client logo wall and the
testimonials follow v2. The ember canvas, magnetic buttons and card tilt stay;
glow blobs, gradient text and glowing card borders are gone.

## Tech stack

| Concern | Choice |
|---------|--------|
| Framework | [Astro 4](https://astro.build), static output |
| Styling | Design tokens and components in `src/styles/global.css`, scoped component CSS, Tailwind 3 utilities |
| Motion | Rising embers behind the home hero (three.js, `EmberField.astro`); magnetic buttons, card tilt, entrance reveals and the milestones timeline in plain JS (`src/scripts/motion.ts`) |
| Hero | Crossfading machine photos (`heroPhotos` in `site.ts`, editable in the console) |
| Type | Space Grotesk and Inter from Google Fonts |

## Commands

```bash
npm install      # install dependencies
npm run dev      # local dev server (http://localhost:4321)
npm run build    # production build -> ./dist
npm run preview  # preview the production build
```

## Project structure

```
src/
  data/site.ts            # content: company, products, stats, branches, clients
  data/content.ts         # what pages import: published console content, else site.ts
  data/cms-sections.ts    # how site.ts exports are grouped into console sections
  admin/                  # /admin console: generated forms, sign-in, save, publish
  layouts/Layout.astro    # <head>, SEO and structured data, nav, footer
  scripts/motion.ts       # reveals, milestones timeline, nav, theme, language
  components/             # Nav, Footer, PageHero, SectionHeading, ProductCard, StatStrip, CtaBand, Icon, Logo, Toolbar
  pages/                  # index, about, products, gallery, branches, clients, contact, admin, 404
  styles/global.css       # colour tokens (dark + light), buttons, cards, logo wall, quotes
functions/, server/, d1/  # content console backend (Cloudflare Pages Functions + D1)
```

## Editing content

Almost all copy lives in **`src/data/site.ts`** — company details, product specs,
stats, branches, countries, clients and testimonials. Edit there and every page updates.

Everything in `site.ts` can also be edited without touching code, from the content
console at **`/admin`** (email and password sign-in, change history, publish button).
The console's backend runs on Cloudflare with the site: Pages Functions in `functions/`
(logic in `server/cms.ts`), a D1 database (`d1/`) and an optional R2 bucket for image
uploads. Setup and day-to-day use are in **`docs/CMS-SETUP.md`**. Once a section has been
saved and published from the console, the console's copy wins over `site.ts` for that section.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and deploys it
to Cloudflare Pages. The content console at `/admin` starts the same workflow when you
press Publish. Setup is in `docs/CMS-SETUP.md`.

## Accessibility, performance and SEO notes

- `prefers-reduced-motion`: entrances show immediately, the hero photos hold still and the
  milestones timeline is drawn complete.
- Motion styles are scoped to `html.js`, so content is visible if scripts fail.
- Each page has its own title (60 characters or fewer) and description (160 or fewer), one
  `h1`, a canonical URL, Open Graph tags, and structured data: Organization/LocalBusiness
  and WebSite on every page, BreadcrumbList on inner pages, an ItemList of Products on
  `/products`. The 404 page and the console are `noindex`.
- `public/sitemap.xml` lists every page with trailing slashes (matching the canonical
  URLs) and the product and gallery images. Update `lastmod` when content changes.
- Photos carry `width`/`height` so the layout does not shift; below-the-fold images load lazily.
