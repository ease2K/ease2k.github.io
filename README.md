# ease2K · Personal website

**English** | [简体中文](README.zh-CN.md)

[Visit the site](https://ease2k.github.io/) · [Chinese site](https://ease2k.github.io/zh.html)

A bilingual Astro portfolio with four project walkthroughs, competitive programming history, an interactive lab and a printable résumé. Only the three experiments hydrate React in the browser.

## Local preview

Use Node.js 24 or 26 and Google Chrome. Install Chinese fonts for the PDF export on Linux.

```sh
npm ci
npm run check
npm test
npm run build
npm run browser
npm run preview
```

Use `npm run dev` for editing. The production build generates the PDFs, sitemap and legacy `/zh.html` entry. Test these with preview.

## Content and publishing

- Update [English](src/data/en.json) and [Chinese](src/data/zh.json) together. Shared routes live in [site.ts](src/site.ts).
- `npm run refresh` updates public blog titles, ratings and GitHub contribution levels. It writes the snapshot only after all sources pass validation. Ordinary local builds work from the saved snapshot.
- Set GitHub Pages to **GitHub Actions** before merging the migration. The [workflow](.github/workflows/pages.yml) verifies pull requests and publishes only `dist/` from main. A daily build at 16:23 UTC refreshes the data. A failed refresh leaves the previous deployment online.
