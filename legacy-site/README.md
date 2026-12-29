# Skill Studio legacy deployment

This directory is a recoverable snapshot of the existing `weidesignrule.pages.dev` static site after moving its road safety section to `https://weikwd.pages.dev/`.

The original Cloudflare Pages project had no linked Git source. Its previous production deployment was `3ef704d5-2d26-4f6c-b079-c431d015a2c4`. The migrated production deployment is `d83ae55b-c384-4a8f-9b7e-c7a7ff61a2df`.

The change removed only the 247 embedded road sign records and the road safety list/category. A prominent link and a `/road-safety.html` redirect point to the new site. The remaining nine skill lists (193 items), 142 feed posts, 78 feed images, manifest, and service worker remain here. The service worker cache name was advanced to prevent old offline HTML from persisting.

To update this site, deploy the directory to the **existing** `weidesignrule` Pages project in Cloudflare account `fc9170f03d8164ac082dc13213ea34d5`. Do not deploy the Next.js `out/` directory to that project.
