# ahmedsami.me

Personal site built with [Astro](https://astro.build): one homepage with a short intro and contact links.

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs the static site to dist/
```

## Cloudflare settings

- Build command: `npm run build`
- Output directory: `dist`
- Node version comes from `.node-version`.

## Where things live

- `src/data/profile.ts` — homepage content: name, title, tagline, contact links
- `src/styles/global.css` — light and dark colors, font (Shantell Sans) and shared styles, in the look of Trust me bro
- `public/cv.pdf` — the CV behind the "Download CV" link
- `src/pages/index.astro` — homepage
- `src/assets/portrait-light.png`, `src/assets/portrait-dark.png` — the homepage portrait for light and dark mode (the dark one has a light outline)
- `src/assets/portrait-bg.jpg` — the portrait with its paper background, used for link previews
- `public/favicon.ico`, `public/icon-192.png`, `public/apple-touch-icon.png` — icons cropped from the portrait; remake them if you change the portrait
- `src/layouts/Base.astro` — shared `<head>` and page wrapper, including SEO and link-preview tags
- `src/lib/seo.ts` — structured data (schema.org) for search engines
- `public/robots.txt` — tells search engines they can crawl the site and where the sitemap is
