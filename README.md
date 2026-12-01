# Plumb Website (`plumb-site`)

Static documentation and landing website for [Plumb](https://github.com/sprajs/plumb), built with Astro, Shiki (loading Plumb's official TextMate grammar), and KaTeX, ready for zero-config deployment on Vercel.

## Development

```sh
npm install
npm run dev
```

## Syncing from `../plumb`

Documentation chapters (`guide/`), `llms.txt`, the TextMate lexer (`editors/vscode/syntaxes/plumb.tmLanguage.json`), and logo assets (`assets/logo/`) are committed so Vercel builds standalone. To refresh them from a sibling checkout of `plumb`:

```sh
npm run sync
# or: PLUMB_REPO=/path/to/plumb npm run sync
```

## Configuration

Update domain, release status, and project contact details in [`src/config/site.ts`](src/config/site.ts) (and `site` in [`astro.config.mjs`](astro.config.mjs)) once your Vercel domain is connected.

## Build & Preview

```sh
npm run check
npm run build
npm run preview
```
