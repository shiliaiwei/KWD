# KWD Road Safety

Khmer-first, static Next.js catalog of 247 Cambodian road safety signs. The site is built for Cloudflare Pages at `https://weikwd.pages.dev/`.

## Content and architecture

- `data/road-signs.json` is the exact road safety snapshot from the live Skill Studio page. It preserves the full metadata, cast, environment, video prompt, and dialogue for every sign.
- `data/source.json` records the source URL and a SHA-256 checksum. `npm run check:data` validates the snapshot; `node scripts/check-data.mjs --live` compares it to the original site.
- `lib/signs.ts` provides typed server-side sign data and category labels. `lib/urls.ts` and `lib/format.ts` are small shared utilities that do not ship the full data set to the browser.
- `app/page.tsx` statically renders the Khmer-first catalog shell. `components/sign-browser.tsx` implements search, category filtering, pagination, and browser-local saved signs.
- `app/signs/[code]/page.tsx` statically generates one search-indexable page per sign, including the full original data.
- `app/privacy/page.tsx`, `app/sitemap.ts`, and `app/robots.ts` provide privacy and discovery pages.
- Google Sans Khmer Loopless is self-hosted from Google Fonts under the included OFL license. Keyline two-tone icons are bundled at build time.
- `legacy-site/` holds the original Skill Studio static site after its road safety section was moved. It is deployed separately to `weidesignrule.pages.dev` and retains the unrelated design lists and feed.

No server-side API or database is required for the current catalog. Adding one later does not require changing the sign schema or URL format.

## Local development

```powershell
npm ci
npm run dev
```

## Validation and deployment

```powershell
npm run check:data
node scripts/check-data.mjs --live
npm run build
```

With a local static server serving `out/`, run the browser smoke check with `npm run smoke`. Set `BASE_URL` to check a deployed version. On systems without Microsoft Edge at the default Windows path, set `BROWSER_PATH` to a Chromium executable.

```powershell
$env:BASE_URL = 'https://weikwd.pages.dev'
npm run smoke
```

The `out/` directory is a static Next.js export. Deploy it to the Cloudflare Pages project `weikwd` in account `fc9170f03d8164ac082dc13213ea34d5`. Use the project's `new` Cloudflare profile only. The existing Skill Studio project contains unrelated lists and feed content and must not be replaced with this export.

All 247 sign pages, the sitemap, robots file, privacy page, and the on-demand full JSON download are produced by the build.
