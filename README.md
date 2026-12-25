# ahmedsami.me

Personal site built with [Astro](https://astro.build): one homepage, drawn as an anime poster, with contact links.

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
- `public/cv.pdf` — the CV behind the CV link
- `src/pages/index.astro` — homepage: one full-screen anime poster with four manga panels as links
- `src/styles/hero.css`, `src/scripts/hero.js`, `src/scripts/hero.frag` — its styles, layout and motion, and the shader that draws the character
- `src/assets/hero/` — the character, his colour and movement maps, and the panel pictures (`-ink` is the black and white one)
- `src/fonts/` — the site's own lettering font; `blade.py` draws every letter and builds the three font files
- `src/assets/avatar.jpg` — the avatar, used for link previews
- `public/favicon.svg`, `public/favicon.ico`, `public/icon-192.png` — the tab icon: the letter A from the lettering font; `public/apple-touch-icon.png` — the avatar, for the iPhone home screen
- `src/layouts/Head.astro` — shared SEO and link-preview tags; `src/layouts/Base.astro` — page wrapper for the 404 page
- `src/styles/global.css` — styles of the 404 page
- `src/lib/seo.ts` — structured data (schema.org) for search engines
- `public/robots.txt` — tells search engines they can crawl the site and where the sitemap is
