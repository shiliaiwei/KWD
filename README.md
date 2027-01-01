# WEI Road Safety

A static Khmer road sign catalog built with Kotlin/JS. It displays 247 signs in 15 categories, with search, filtering, pagination, saved signs, detail pages, prompt and JSON views, copying, and PNG downloads. The sign records remain in `data/road-signs.json`.

The catalog has a three-action navigation pill for Catalog, Saved, and Menu. Menu includes Privacy and Settings. Settings can hide English descriptions and reduce motion; the choices remain in browser local storage. Typography follows role-based tokens for Khmer content and display, English, numbers, and code. The [navigation and typography specification](docs/design/navigation-typography.md) records the component states and exact values.

Bookmark controls on sign cards and detail pages use a lift-and-flip animation built with [Hang Time UI](https://github.com/finktheartist/hang-time-ui) by Justin Finkelman. The animation is muted by default; saving and removing signs still uses the site's existing local storage. The upstream core and its license, font license, Three.js license, and sound credits are kept in `public/hang-time/`.

## Build and run

Requires Node.js 22 and Java 17 or newer. On Linux and macOS, the build downloads and verifies Eclipse Temurin 21 when Java is unavailable. The Gradle wrapper downloads Gradle automatically.

```sh
npm install
npm run build
npm run start
```

`npm run build` validates the source data, compiles Kotlin/JS, and writes the static site to `out/`. `npm run start` serves `out/` locally with Wrangler Pages. Cloudflare Pages should use `npm run build` and `out` as its output directory.

## Data and Hugging Face

The website does not fetch data from Hugging Face. The build copies `data/road-signs.json` and `data/sign-image-versions.json` into the static site, and sign images load from Cloudinary. The following datasets belong to the `shiliaiwei` Hugging Face account (inventory checked 2027-01-01):

| Dataset | Visibility | Contents |
| --- | --- | --- |
| [cambodia-road-safety](https://huggingface.co/datasets/shiliaiwei/cambodia-road-safety) | Private | A 247-sign master JSON file, a prompt text file, and JSON/text pairs for 15 sign categories. |
| [road-sign-videos](https://huggingface.co/datasets/shiliaiwei/road-sign-videos) | Public | 4,416 MP4 files: 3,461 in the English pool and 955 in the Khmer pool. |
| [road-sign-tube](https://huggingface.co/datasets/shiliaiwei/road-sign-tube) | Private | Mostly folder placeholders and platform manifests, plus scripts and one MP4. |

All 247 sign codes in the Hugging Face master also appear in the website data, but the record contents differ. There is no automatic sync, and the website does not load the Hugging Face videos.

## Project layout

- `src/jsMain/kotlin/Main.kt`: Kotlin browser UI and interactions.
- `src/jsMain/resources/index.html`: HTML shell.
- `web/globals.css` and `web/fonts.css`: styles (retained from the existing design).
- `data/road-signs.json`: canonical sign records, including scenes and dialogue.
- `data/sign-image-versions.json`: Cloudinary image versions.
- `build.gradle.kts`: Kotlin/JS build and static page, sitemap, and robots generation.
- `scripts/check-data.mjs`: dataset validation.

The generated site uses the existing URLs (`/`, `/privacy/`, and `/signs/<code>/`). Saved signs stay in the visitor's browser local storage.
