# WEI Road Safety

A static Khmer road sign catalog built with Kotlin/JS. It displays 247 signs in 15 categories, with search, filtering, pagination, saved signs, detail pages, prompt and JSON views, copying, and PNG downloads. The sign records remain in `data/road-signs.json`.

## Build and run

Requires Node.js 22 and Java 17 or newer. On Linux and macOS, the build downloads and verifies Eclipse Temurin 21 when Java is unavailable. The Gradle wrapper downloads Gradle automatically.

```sh
npm install
npm run build
npm run start
```

`npm run build` validates the source data, compiles Kotlin/JS, and writes the static site to `out/`. `npm run start` serves `out/` locally with Wrangler Pages. Cloudflare Pages should use `npm run build` and `out` as its output directory.

## Project layout

- `src/jsMain/kotlin/Main.kt`: Kotlin browser UI and interactions.
- `src/jsMain/resources/index.html`: HTML shell.
- `web/globals.css` and `web/fonts.css`: styles (retained from the existing design).
- `data/road-signs.json`: canonical sign records, including scenes and dialogue.
- `data/sign-image-versions.json`: Cloudinary image versions.
- `build.gradle.kts`: Kotlin/JS build and static page, sitemap, and robots generation.
- `scripts/check-data.mjs`: dataset validation.

The generated site uses the existing URLs (`/`, `/privacy/`, and `/signs/<code>/`). Saved signs stay in the visitor's browser local storage.
