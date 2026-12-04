# Plumb Website (`plumb-site`)

Static documentation and landing website for [Plumb](https://github.com/plumblang/plumb), built with Astro, Shiki (loading Plumb's official TextMate grammar), and KaTeX, ready for zero-config deployment on Vercel.

## Development

```sh
npm install
npm run dev
```

## Syncing from `../plumb`

`npm run sync` imports the guide (`guide/`), `llms.txt`, and the TextMate grammar (`editors/vscode/syntaxes/plumb.tmLanguage.json`) from `../plumb`. It also generates `public/llms-full.txt` and `public/docs-search.json`. The generated files are committed so Vercel can build from this repository alone.

```sh
npm run sync
# or: PLUMB_REPO=/path/to/plumb npm run sync
```

The site's brand assets live in `public/brand/`. Sync copies `plumb-icon.svg` and `favicon.ico` from that directory to `public/favicon.svg` and `public/favicon.ico`, respectively.

## Configuration

Update domain, release status, and project contact details in [`src/config/site.ts`](src/config/site.ts) (and `site` in [`astro.config.mjs`](astro.config.mjs)) once your Vercel domain is connected.

## Build & Preview

```sh
npm run check
npm run build
npm run preview
```
